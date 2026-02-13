import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { getLocales } from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Import translations
import en from '../locales/en.json';
import hi from '../locales/hi.json';

const LANGUAGE_STORAGE_KEY = 'app_language';

// Language resources
const resources = {
  en: { translation: en },
  hi: { translation: hi },
};

// Get saved language or use device locale
const getInitialLanguage = async (): Promise<string> => {
  try {
    // Check saved language
    const savedLanguage = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (savedLanguage) {
      return savedLanguage;
    }
    
    // Get device locale with null handling
    const locales = getLocales();
    const deviceLocale = locales?.[0]?.languageCode ?? 'en';
    
    // Return if supported, otherwise fallback to English
    return resources[deviceLocale as keyof typeof resources] ? deviceLocale : 'en';
  } catch (error) {
    console.error('Error getting initial language:', error);
    return 'en';
  }
};

// Configure i18n
i18n.use(initReactI18next);

// Initialize
const initializeI18n = async () => {
  const language = await getInitialLanguage();

  if (!i18n.isInitialized) {
    i18n.init({
      resources,
      lng: language,
      fallbackLng: 'en',
      interpolation: {
        escapeValue: false,
      },
      react: {
        useSuspense: false,
      },
    });
  }
};

// Save language preference
export const changeLanguage = async (language: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    await i18n.changeLanguage(language);
  } catch (error) {
    console.error('Error changing language:', error);
  }
};

// Get available languages
export const getAvailableLanguages = () => [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
];

// Get current device locale info (with null handling)
export const getDeviceLocale = () => {
  const locales = getLocales();
  return locales && locales.length > 0 ? locales[0] : null;
};

// Initialize
initializeI18n();

export default i18n;