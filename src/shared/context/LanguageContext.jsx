import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const LanguageContext = createContext(null);

const DICTIONARY = {
  en: {
    howItWorks: 'How it works',
    impact: 'Impact',
    leaderboard: 'Leaderboard',
    flowMap: 'Flow map',
    heatmap: 'Heatmap',
    about: 'About us',
    settings: 'Settings',
    appearance: 'Appearance',
    language: 'Language',
    lightMode: 'Light',
    darkMode: 'Dark',
    myPortal: 'My portal',
    login: 'Log in',
    signup: 'Sign up',
    donateFood: 'Donate food',
    findFood: 'Find food',
    logout: 'Log out',
    heroEyebrow: 'Lahore food rescue network · PFA aligned',
    heroTitle: 'Good food deserves a plate, not a bin.',
    heroSubtitle:
      'Connecting restaurants, banquet halls, and generous households with nearby shelters and volunteer food heroes in real time. Fast, dignified, and safe.',
    activeDispatch: 'Active dispatch',
    openLiveFeed: 'Open live feed',
    loadingLabel: 'SharePlate Lahore',
    dashboard: 'Dashboard',
    postFood: 'Post food',
    trackDelivery: 'Track delivery',
    messages: 'Messages',
    alerts: 'Alerts',
    profile: 'Profile',
  },
  ur: {
    howItWorks: 'طریقہ کار',
    impact: 'اثرات',
    leaderboard: 'لیڈر بورڈ',
    flowMap: 'فلو میپ',
    heatmap: 'ہیٹ میپ',
    about: 'ہمارے بارے میں',
    settings: 'ترتیبات',
    appearance: 'ظاہری شکل',
    language: 'زبان',
    lightMode: 'روشن',
    darkMode: 'تاریک',
    myPortal: 'میرا پورٹل',
    login: 'لاگ ان',
    signup: 'سائن اپ',
    donateFood: 'کھانا عطیہ کریں',
    findFood: 'کھانا تلاش کریں',
    logout: 'لاگ آؤٹ',
    heroEyebrow: 'لاہور فوڈ ریسکیو نیٹ ورک · پی ایف اے کے مطابق',
    heroTitle: 'اچھا کھانا کوڑے دان نہیں، دسترخوان کا حقدار ہے۔',
    heroSubtitle:
      'ریسٹورنٹس، شادی ہالز اور گھروں کے فاضل کھانے کو فوری طور پر قریبی شیلٹرز اور رضاکاروں کے ذریعے ضرورت مندوں تک پہنچائیں۔',
    activeDispatch: 'جاری ترسیل',
    openLiveFeed: 'لائیو فیڈ دیکھیں',
    loadingLabel: 'شیر پلیٹ لاہور',
    dashboard: 'ڈیش بورڈ',
    postFood: 'کھانا شامل کریں',
    trackDelivery: 'ترسیل دیکھیں',
    messages: 'پیغامات',
    alerts: 'اطلاعات',
    profile: 'پروفائل',
  },
};

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState('en');

  useEffect(() => {
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  const toggleLanguage = useCallback(() => {
    setLang((prev) => (prev === 'en' ? 'ur' : 'en'));
  }, []);

  const t = useCallback(
    (key) => DICTIONARY[lang]?.[key] || DICTIONARY.en[key] || key,
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      lang: 'en',
      setLang: () => {},
      toggleLanguage: () => {},
      t: (key) => DICTIONARY.en[key] || key,
    };
  }
  return ctx;
}
