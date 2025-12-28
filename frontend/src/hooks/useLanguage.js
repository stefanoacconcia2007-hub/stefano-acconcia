import { useState, useEffect } from 'react';
import { translations } from '../i18n/translations';

export const useLanguage = () => {
  const [language, setLanguage] = useState(() => {
    const saved = localStorage.getItem('pac-calculator-language');
    return saved || 'it';
  });

  useEffect(() => {
    localStorage.setItem('pac-calculator-language', language);
  }, [language]);

  const t = (key) => {
    return translations[language]?.[key] || translations['it'][key] || key;
  };

  return { language, setLanguage, t };
};
