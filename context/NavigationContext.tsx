
import React, { createContext, useState, useContext, ReactNode } from 'react';
import { NavigationContextType, Page } from '../types';

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

export const NavigationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [page, setPageState] = useState<Page>('home');
    const [params, setParams] = useState<any>(null);

    const setPage = (newPage: Page, newParams: any = null) => {
        setPageState(newPage);
        setParams(newParams);
        window.scrollTo(0, 0);
    };

    const value = { page, setPage, params };

    return (
        <NavigationContext.Provider value={value}>
            {children}
        </NavigationContext.Provider>
    );
};

export const useNavigation = (): NavigationContextType => {
    const context = useContext(NavigationContext);
    if (context === undefined) {
        throw new Error('useNavigation must be used within a NavigationProvider');
    }
    return context;
};
