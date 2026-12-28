import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language, Theme, translations } from '../i18n/translations';
import { fetchSiteSettings } from '../services/api';
import { cloneSiteSettings, defaultSiteSettings, type SiteSettings } from '../types/site-settings';

interface AppContextType {
  lang: Language;
  theme: Theme;
  dir: 'rtl' | 'ltr';
  toggleLanguage: () => void;
  toggleTheme: () => void;
  t: (key: keyof typeof translations.ar) => string;
  settings: SiteSettings;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Language>(() => {
    return (localStorage.getItem('app_lang') as Language) || 'ar';
  });

  const [theme, setTheme] = useState<Theme>(() => {
    return (localStorage.getItem('app_theme') as Theme) || 'light';
  });

  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  // Dashboard-managed labels (branches, phones, hero line). Defaults match
  // the previous hard-coded values and are replaced once settings load.
  const [settings, setSettings] = useState<SiteSettings>(() => cloneSiteSettings(defaultSiteSettings));

  useEffect(() => {
    let cancelled = false;
    fetchSiteSettings()
      .then((loaded) => {
        if (!cancelled && loaded && Array.isArray(loaded.branches) && loaded.branches.length > 0) {
          setSettings(loaded);
        }
      })
      .catch(() => {
        // Keep the label defaults; car inventory has its own error state.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Apply language, direction, and dark mode on mount or state change
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('lang', lang);
    root.setAttribute('dir', dir);
    localStorage.setItem('app_lang', lang);
  }, [lang, dir]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('app_theme', theme);
  }, [theme]);

  const toggleLanguage = () => {
    setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const t = (key: keyof typeof translations.ar): string => {
    return translations[lang][key] || translations['ar'][key] || key;
  };

  return (
    <AppContext.Provider value={{ lang, theme, dir, toggleLanguage, toggleTheme, t, settings }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
