import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const LANG_STORAGE_KEY = 'shareplate_lang_v1';

const TRANSLATIONS = {
  en: {
    'nav.howItWorks': 'How it works',
    'nav.impact': 'Impact',
    'nav.leaderboard': 'Leaderboard',
    'nav.flowMap': 'Flow map',
    'nav.heatmap': 'Heatmap',
    'nav.about': 'About us',
    'nav.login': 'Log in',
    'nav.loginSwitch': 'Log in / Switch role',
    'nav.myPortal': 'My portal',
    'nav.signup': 'Sign up',
    'nav.createAccount': 'Create account',
    'nav.donateFood': 'Donate food',
    'nav.donateSurplus': 'Donate surplus food',
    'nav.logout': 'Log out',
    'hero.title': 'Good food deserves a plate, not a bin.',
    'hero.donate': 'Donate food',
    'hero.find': 'Find food',
    'net.offline': "You're offline — some live updates are paused",
    'net.waking': 'Waking up server — hang tight, this can take a moment…',
    'footer.platform': 'Platform',
    'footer.tagline':
      'Good food deserves a plate, not a bin. Connecting surplus hospitality, banquet, and household food across Lahore with verified NGOs and shelters in real-time.',
    'footer.location': 'Lahore, Punjab • PFA Food Safety Aligned',
    'lang.toggleLabel': 'Switch language to Urdu',
    'lang.toggleText': 'اردو',
  },
  ur: {
    'nav.howItWorks': 'یہ کیسے کام کرتا ہے',
    'nav.impact': 'اثرات',
    'nav.leaderboard': 'لیڈر بورڈ',
    'nav.flowMap': 'فلو میپ',
    'nav.heatmap': 'ہیٹ میپ',
    'nav.about': 'ہمارے بارے میں',
    'nav.login': 'لاگ ان',
    'nav.loginSwitch': 'لاگ ان / کردار بدلیں',
    'nav.myPortal': 'میرا پورٹل',
    'nav.signup': 'سائن اپ',
    'nav.createAccount': 'اکاؤنٹ بنائیں',
    'nav.donateFood': 'کھانا عطیہ کریں',
    'nav.donateSurplus': 'اضافی کھانا عطیہ کریں',
    'nav.logout': 'لاگ آؤٹ',
    'hero.title': 'اچھا کھانا کوڑے دان کا نہیں، پلیٹ کا حقدار ہے۔',
    'hero.donate': 'کھانا عطیہ کریں',
    'hero.find': 'کھانا تلاش کریں',
    'net.offline': 'آپ آف لائن ہیں — کچھ لائیو اپڈیٹس رکی ہوئی ہیں',
    'net.waking': 'سرور شروع ہو رہا ہے — براہِ کرم چند لمحے انتظار کریں…',
    'footer.platform': 'پلیٹ فارم',
    'footer.tagline':
      'اچھا کھانا کوڑے دان کا نہیں، پلیٹ کا حقدار ہے۔ لاہور کے ریستورانوں، شادی ہالوں اور گھروں کا اضافی کھانا تصدیق شدہ این جی اوز اور پناہ گاہوں تک فوری پہنچائیں۔',
    'footer.location': 'لاہور، پنجاب • پنجاب فوڈ اتھارٹی سے ہم آہنگ',
    'lang.toggleLabel': 'Switch language to English',
    'lang.toggleText': 'EN',
  },
};

const LanguageContext = createContext({
  lang: 'en',
  isUrdu: false,
  setLang: () => {},
  toggleLang: () => {},
  t: (_key, fallback) => fallback || '',
});

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      return localStorage.getItem(LANG_STORAGE_KEY) === 'ur' ? 'ur' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    const isUr = lang === 'ur';
    document.documentElement.lang = isUr ? 'ur' : 'en';
    document.documentElement.dir = isUr ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const setLang = useCallback((next) => {
    setLangState(next === 'ur' ? 'ur' : 'en');
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'ur' ? 'en' : 'ur'));
  }, []);

  const t = useCallback(
    (key, fallback = '') => TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || fallback,
    [lang]
  );

  const value = useMemo(
    () => ({ lang, isUrdu: lang === 'ur', setLang, toggleLang, t }),
    [lang, setLang, toggleLang, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
