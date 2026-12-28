/**
 * Zoopp Customer App — i18n setup
 * Uses i18next + react-i18next
 * Supported languages: en (English), hi (Hindi)
 */

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './en.json';
import hi from './hi.json';

export const resources = {
  en: { translation: en },
  hi: { translation: hi },
} as const;

i18n.use(initReactI18next).init({
  resources,
  lng: 'en',           // default; override via storage on boot
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false, // React handles XSS
  },
  compatibilityJSON: 'v4',
});

export default i18n;
