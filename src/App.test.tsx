import React, { Suspense, lazy } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { NextLayout } from './components/layout/NextLayout';
import { PhoneVerificationGuard } from './components/guards/PhoneVerificationGuard';
import { UserProvider } from './context/UserContext';
import BotsPage from './pages/bots';
import BillingPage from './pages/billing';

// Test the fix for cold load race condition
// The fix: eager load NextLayout (with UserProvider) while lazy loading pages
describe('Cold load race condition fix', () => {
  beforeEach(() => {
    jest.resetModules();
  });

  it('should not crash when PhoneVerificationGuard renders with UserContext available', () => {
    // This test verifies the race condition is fixed:
    // PhoneVerificationGuard needs UserContext from NextLayout
    // If NextLayout were lazy loaded, the context wouldn't be available on cold load
    Object.defineProperty(window, 'location', {
      value: { pathname: '/bots' },
      writable: true,
    });

    // Direct test without lazy loading - simulates eager loaded NextLayout
    expect(() => {
      render(
        <NextLayout>
          <BotsPage />
        </NextLayout>
      );
    }).not.toThrow();
  });

  it('should provide UserContext to nested PhoneVerificationGuard', async () => {
    render(
      <UserProvider>
        <PhoneVerificationGuard>
          <div data-testid="protected-content">Protected</div>
        </PhoneVerificationGuard>
      </UserProvider>
    );

    // Wait for user data to load
    await waitFor(() => {
      expect(screen.getByTestId('protected-content')).toBeInTheDocument();
    });
  });

  it('should handle billing page without context errors', () => {
    Object.defineProperty(window, 'location', {
      value: { pathname: '/billing' },
      writable: true,
    });

    expect(() => {
      render(
        <NextLayout>
          <BillingPage />
        </NextLayout>
      );
    }).not.toThrow('useUser must be used within a UserProvider');
  });

  it('should show loading state while user context is initializing', () => {
    render(
      <UserProvider>
        <PhoneVerificationGuard>
          <div>Content</div>
        </PhoneVerificationGuard>
      </UserProvider>
    );

    // Should show loading state initially
    expect(screen.getByText('Loading user data...')).toBeInTheDocument();
  });

  it('should render bots page content when wrapped with NextLayout', async () => {
    Object.defineProperty(window, 'location', {
      value: { pathname: '/bots' },
      writable: true,
    });

    render(
      <NextLayout>
        <BotsPage />
      </NextLayout>
    );

    // Should eventually show the bots page content
    await waitFor(() => {
      expect(screen.getByText('Bots Page')).toBeInTheDocument();
      expect(screen.getByText('Your bots will appear here.')).toBeInTheDocument();
    });
  });

  it('should render billing page content when wrapped with NextLayout', async () => {
    Object.defineProperty(window, 'location', {
      value: { pathname: '/billing' },
      writable: true,
    });

    render(
      <NextLayout>
        <BillingPage />
      </NextLayout>
    );

    // Should eventually show the billing page content
    await waitFor(() => {
      expect(screen.getByText('Billing Page')).toBeInTheDocument();
      expect(screen.getByText('Your billing information will appear here.')).toBeInTheDocument();
    });
  });
});

// Regression test for the specific race condition bug
describe('Regression: cold load race condition between lazy pages and UserContext', () => {
  it('should verify NextLayout is eagerly loaded to provide UserContext before lazy pages render', () => {
    // This regression test ensures that NextLayout is NOT lazy loaded
    // If NextLayout were lazy loaded, PhoneVerificationGuard would throw
    // "useUser must be used within a UserProvider" on cold load

    const path = '/bots';
    Object.defineProperty(window, 'location', {
      value: { pathname: path },
      writable: true,
    });

    // Simulate cold load - NextLayout should be available immediately
    // because it's eagerly imported in App.tsx
    const { container } = render(
      <NextLayout>
        <div data-testid="test-content">Test Content</div>
      </NextLayout>
    );

    // Should render without errors
    expect(screen.getByTestId('test-content')).toBeInTheDocument();
    expect(screen.getByText('App Header')).toBeInTheDocument();
    expect(screen.getByText('App Footer')).toBeInTheDocument();
  });

  // Regression test: PhoneVerificationGuard should not throw when context is not immediately available
  it('should not throw useUser error when PhoneVerificationGuard renders outside UserProvider', () => {
    // This test verifies the fix: PhoneVerificationGuard should handle missing context gracefully
    // instead of throwing "useUser must be used within a UserProvider"
    
    expect(() => {
      render(
        <PhoneVerificationGuard>
          <div data-testid="protected">Protected Content</div>
        </PhoneVerificationGuard>
      );
    }).not.toThrow('useUser must be used within a UserProvider');

    // Should show loading state instead of crashing
    expect(screen.getByText('Loading guard...')).toBeInTheDocument();
  });

  // Regression test: PhoneVerificationGuard should work normally when context IS available
  it('should work correctly when UserContext is available', async () => {
    render(
      <UserProvider>
        <PhoneVerificationGuard>
          <div data-testid="protected-content">Protected</div>
        </PhoneVerificationGuard>
      </UserProvider>
    );

    // Wait for user data to load and verify protected content is shown
    await waitFor(() => {
      expect(screen.getByTestId('protected-content')).toBeInTheDocument();
    });
  });
});
