import { createContext, useContext, useState } from 'react';
import { translations } from '../i18n/translations.js';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => localStorage.getItem('ventanex-language') || 'es');

  const toggleLanguage = () => {
    setLanguage((current) => {
      const nextLanguage = current === 'es' ? 'en' : 'es';
      localStorage.setItem('ventanex-language', nextLanguage);
      return nextLanguage;
    });
  };

  const t = (path) => path.split('.').reduce((value, key) => value?.[key], translations[language]) ?? path;

  return <LanguageContext.Provider value={{ language, toggleLanguage, t }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
