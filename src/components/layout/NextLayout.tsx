import React, { ReactNode, Suspense } from 'react';
import { UserProvider } from '../../context/UserContext';

interface NextLayoutProps {
  children: ReactNode;
}

// Loading fallback for the layout itself
function LayoutLoading() {
  return (
    <div className="next-layout-loading">
      <div>Loading app...</div>
    </div>
  );
}

export function NextLayout({ children }: NextLayoutProps) {
  return (
    <UserProvider>
      <div className="next-layout">
        <header><h1>App Header</h1></header>
        <main>
          <Suspense fallback={<div>Loading content...</div>}>
            {children}
          </Suspense>
        </main>
        <footer><p>App Footer</p></footer>
      </div>
    </UserProvider>
  );
}

// Wrapped version with outer Suspense for cold load protection
export function NextLayoutWithSuspense({ children }: NextLayoutProps) {
  return (
    <Suspense fallback={<LayoutLoading />}>
      <NextLayout>{children}</NextLayout>
    </Suspense>
  );
}
