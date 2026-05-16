import { createContext, useContext, useState } from 'react';

export type Page = 'home' | 'history' | 'settings';

type NavigationProviderState = {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
};

const initialState: NavigationProviderState = {
  currentPage: 'home',
  setCurrentPage: () => null,
};

const NavigationProviderContext =
  createContext<NavigationProviderState>(initialState);

export function NavigationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [currentPage, setCurrentPage] = useState<Page>('home');

  return (
    <NavigationProviderContext.Provider value={{ currentPage, setCurrentPage }}>
      {children}
    </NavigationProviderContext.Provider>
  );
}

export const useNavigation = () => {
  const context = useContext(NavigationProviderContext);
  if (context === undefined) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return context;
};
