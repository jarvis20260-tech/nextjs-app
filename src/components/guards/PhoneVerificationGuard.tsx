import React, { ReactNode } from 'react';
import { useUser, useUserOrNull } from '../../context/UserContext';

interface PhoneVerificationGuardProps {
  children: ReactNode;
  fallback?: ReactNode;
}

// Safe version that handles the case where context might not be ready
// This prevents the race condition on cold load
export function PhoneVerificationGuard({ children, fallback }: PhoneVerificationGuardProps) {
  // First check if context is available to prevent "useUser must be used within a UserProvider" error
  const context = useUserOrNull();

  // If context is not available yet, show loading state instead of throwing
  if (context === undefined) {
    return <div>Loading guard...</div>;
  }

  // Now it's safe to use useUser() since we know context exists
  const { user, isLoading } = useUser();

  if (isLoading) {
    return <div>Loading user data...</div>;
  }

  if (!user?.phoneVerified) {
    return fallback || <div>Please verify your phone number to access this page.</div>;
  }

  return <>{children}</>;
}

// Additional safe wrapper that can be used with Suspense
export function SafePhoneVerificationGuard({ children, fallback }: PhoneVerificationGuardProps) {
  const context = useUserOrNull();

  // If context is not available yet, show loading state instead of throwing
  if (context === undefined) {
    return <div>Loading guard...</div>;
  }

  return (
    <PhoneVerificationGuard fallback={fallback}>
      {children}
    </PhoneVerificationGuard>
  );
}
