import React, { Suspense, lazy } from 'react';
import { NextLayout } from './components/layout/NextLayout';

// Pages are lazy loaded - layout is eager loaded to provide UserContext
const BotsPage = lazy(() => import('./pages/bots'));
const BillingPage = lazy(() => import('./pages/billing'));

// Loading component for Suspense fallbacks
function PageLoading() {
  return <div>Loading page...</div>;
}

function App() {
  const path = window.location.pathname;

  // Render the appropriate page based on path
  const renderPage = () => {
    switch (path) {
      case '/bots':
        return <BotsPage />;
      case '/billing':
        return <BillingPage />;
      default:
        return <div>Welcome to the app</div>;
    }
  };

  return (
    <NextLayout>
      <Suspense fallback={<PageLoading />}>
        {renderPage()}
      </Suspense>
    </NextLayout>
  );
}

export default App;
