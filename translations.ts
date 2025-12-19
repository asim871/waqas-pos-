
import { TRANSLATIONS } from './constants';
import { Language } from './types';

export const getTranslation = (lang: Language, key: keyof typeof TRANSLATIONS.en) => {
  return TRANSLATIONS[lang][key] || TRANSLATIONS.en[key];
};
