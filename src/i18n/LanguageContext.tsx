import {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  ReactNode,
} from 'react';
import {
  BookingAddon,
  GalleryItem,
  PropertyHighlight,
  Room,
} from '../data/hotelData';
import {
  ADDON_TRANSLATIONS,
  GALLERY_TITLE_TRANSLATIONS,
  Language,
  PROPERTY_TRANSLATIONS,
  ROOM_TRANSLATIONS,
  TRANSLATIONS,
  TranslationDictionary,
} from './translations';

const LANG_STORAGE_KEY = 'kingdom_luxury_lang_v1';

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  isRtl: boolean;
  t: TranslationDictionary;
  localizeRoom: (room: Room) => Room;
  localizeProperty: (
    property: PropertyHighlight
  ) => PropertyHighlight & { tabLabel: string };
  localizeAddon: (addon: BookingAddon) => BookingAddon;
  localizeGalleryTitle: (item: GalleryItem) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function loadInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'fr' || saved === 'ar') {
      return saved;
    }
  } catch {
    // Ignore storage access restrictions
  }
  return 'en';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(loadInitialLanguage);

  useEffect(() => {
    const dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
    document.documentElement.dir = dir;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // Ignore storage access restrictions
    }
  }, [language]);

  const value = useMemo<LanguageContextValue>(() => {
    const isRtl = language === 'ar';
    const t = TRANSLATIONS[language];

    const localizeRoom = (room: Room): Room => {
      if (language === 'en') return room;
      const override = ROOM_TRANSLATIONS[language][room.id];
      return override ? { ...room, ...override } : room;
    };

    const localizeProperty = (
      property: PropertyHighlight
    ): PropertyHighlight & { tabLabel: string } => {
      if (language === 'en') {
        return {
          ...property,
          tabLabel: property.title.replace('Hotel Dar Diaf ', ''),
        };
      }
      const override = PROPERTY_TRANSLATIONS[language][property.id];
      if (!override) {
        return {
          ...property,
          tabLabel: property.title.replace('Hotel Dar Diaf ', ''),
        };
      }
      return {
        ...property,
        ...override,
      };
    };

    const localizeAddon = (addon: BookingAddon): BookingAddon => {
      if (language === 'en') return addon;
      const override = ADDON_TRANSLATIONS[language][addon.id];
      return override ? { ...addon, ...override } : addon;
    };

    const localizeGalleryTitle = (item: GalleryItem): string => {
      if (language === 'en') return item.title;
      return GALLERY_TITLE_TRANSLATIONS[language][item.id] ?? item.title;
    };

    return {
      language,
      setLanguage,
      isRtl,
      t,
      localizeRoom,
      localizeProperty,
      localizeAddon,
      localizeGalleryTitle,
    };
  }, [language]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used inside a LanguageProvider');
  }
  return ctx;
}
