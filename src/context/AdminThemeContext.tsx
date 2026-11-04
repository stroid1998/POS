import React, { createContext, useContext, useEffect, useState } from 'react';

type AdminThemeMode = 'dark' | 'light';

interface AdminThemeContextType {
  themeMode: AdminThemeMode;
  isDark: boolean;
  toggleThemeMode: () => void;
  setThemeMode: (mode: AdminThemeMode) => void;
}

const AdminThemeContext = createContext<AdminThemeContextType | undefined>(undefined);

const STORAGE_KEY = 'dukaanhq_admin_theme_mode';

export const AdminThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeMode, setThemeModeState] = useState<AdminThemeMode>(() => {
    if (typeof window === 'undefined') return 'dark';
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'light' ? 'light' : 'dark';
  });

  const isDark = themeMode === 'dark';

  useEffect(() => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      if (isDark) {
        root.classList.add('dark');
        root.classList.remove('light');
      } else {
        root.classList.remove('dark');
        root.classList.add('light');
      }
    }
  }, [isDark]);

  const setThemeMode = (mode: AdminThemeMode) => {
    setThemeModeState(mode);
    localStorage.setItem(STORAGE_KEY, mode);
  };

  const toggleThemeMode = () => {
    const next = themeMode === 'dark' ? 'light' : 'dark';
    setThemeMode(next);
  };

  return (
    <AdminThemeContext.Provider
      value={{
        themeMode,
        isDark,
        toggleThemeMode,
        setThemeMode,
      }}
    >
      <div className={isDark ? 'dark bg-slate-950 text-slate-100 min-h-screen' : 'light bg-slate-50 text-slate-900 min-h-screen'}>
        {children}
      </div>
    </AdminThemeContext.Provider>
  );
};

export const useAdminTheme = (): AdminThemeContextType => {
  const ctx = useContext(AdminThemeContext);
  if (!ctx) {
    // Fallback if rendered outside provider
    return {
      themeMode: 'dark',
      isDark: true,
      toggleThemeMode: () => {},
      setThemeMode: () => {},
    };
  }
  return ctx;
};
