import React, { createContext, useContext, useMemo, useState } from 'react';

type AccountRole = 'buyer' | 'seller' | 'both';

export type ScrapifyUser = {
  name: string;
  phone: string;
  email: string;
  role: AccountRole;
};

type UserContextValue = {
  user: ScrapifyUser | null;
  setUser: (user: ScrapifyUser) => void;
  clearUser: () => void;
};

const UserContext = createContext<UserContextValue | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<ScrapifyUser | null>(null);

  const value = useMemo<UserContextValue>(() => ({
    user,
    setUser: setUserState,
    clearUser: () => setUserState(null),
  }), [user]);

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useScrapifyUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useScrapifyUser must be used inside UserProvider.');
  }
  return context;
}
