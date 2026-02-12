import React, { createContext, useContext, ReactNode, useState, useEffect } from 'react';

interface User {
  id: string;
  name: string;
  phoneVerified: boolean;
}

interface UserContextType {
  user: User | null;
  isLoading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Simulate async user loading
    const timer = setTimeout(() => {
      setUser({
        id: '1',
        name: 'Test User',
        phoneVerified: true,
      });
      setIsLoading(false);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  const value: UserContextType = { user, isLoading };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}

// Hook to check if user context is ready (for Suspense integration)
export function useUserOrNull() {
  return useContext(UserContext);
}
