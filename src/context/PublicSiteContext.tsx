import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import {
  BOOKING_ADDONS,
  BookingAddon,
  GALLERY_ITEMS,
  GalleryItem,
  HERO_IMAGE,
  HOTEL_INFO,
  HOTEL_ROOMS,
  LOGO_IMAGE,
  Room,
} from '../data/hotelData';

export interface PublicPromotion {
  id: number;
  title: string;
  code: string;
  description: string;
  image: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  startDate: string;
  endDate: string;
  applicableRoomTypes: string[];
}

export interface PublicTestimonial {
  id: number;
  guestName: string;
  rating: number;
  title: string;
  comment: string;
  reply: string;
  createdAt: string;
}

export interface PublicSiteSettings {
  hotelName: string;
  fullName: string;
  logoUrl: string;
  currency: string;
  timezone: string;
  taxRatePercent: number;
  checkInTime: string;
  checkOutTime: string;
  onlineBookingEnabled: boolean;
  reservationPolicy: string;
  cancellationPolicy: string;
}

export interface LiveRoom extends Room {
  weekendPrice?: number | null;
  minStay?: number;
  maxStay?: number;
  operationalRooms?: number;
  availableNow?: number;
}

export interface PublicSiteContextValue {
  loaded: boolean;
  livePricingVerified: boolean;
  previewMode: boolean;
  settings: PublicSiteSettings;
  rooms: LiveRoom[];
  gallery: GalleryItem[];
  addons: BookingAddon[];
  promotions: PublicPromotion[];
  testimonials: PublicTestimonial[];
  cms: Record<string, any>;
  formatMoney: (amount: number) => string;
  refresh: () => Promise<void>;
}

const DEFAULT_SETTINGS: PublicSiteSettings = {
  hotelName: HOTEL_INFO.name,
  fullName: HOTEL_INFO.fullName,
  logoUrl: LOGO_IMAGE,
  currency: 'DZD',
  timezone: 'Africa/Algiers',
  taxRatePercent: 9,
  checkInTime: '14:00',
  checkOutTime: '12:00',
  onlineBookingEnabled: true,
  reservationPolicy: '',
  cancellationPolicy: '',
};

export function formatMoneyWithCurrency(amount: number, currency: string): string {
  const rounded = Math.round(Number(amount || 0));
  const formatted = rounded.toLocaleString('en-US');
  if (currency === 'USD') return `$${formatted}`;
  if (currency === 'EUR') return `€${formatted}`;
  return `${formatted} ${currency || 'DZD'}`;
}

const PublicSiteContext = createContext<PublicSiteContextValue>({
  loaded: false,
  livePricingVerified: false,
  previewMode: false,
  settings: DEFAULT_SETTINGS,
  rooms: HOTEL_ROOMS,
  gallery: GALLERY_ITEMS,
  addons: BOOKING_ADDONS,
  promotions: [],
  testimonials: [],
  cms: { hero: { heroImage: HERO_IMAGE } },
  formatMoney: (amount) => formatMoneyWithCurrency(amount, 'DZD'),
  refresh: async () => {},
});

export function PublicSiteProvider({ children }: { children: ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [livePricingVerified, setLivePricingVerified] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [settings, setSettings] = useState<PublicSiteSettings>(DEFAULT_SETTINGS);
  const [rooms, setRooms] = useState<LiveRoom[]>(HOTEL_ROOMS);
  const [gallery, setGallery] = useState<GalleryItem[]>(GALLERY_ITEMS);
  const [addons, setAddons] = useState<BookingAddon[]>(BOOKING_ADDONS);
  const [promotions, setPromotions] = useState<PublicPromotion[]>([]);
  const [testimonials, setTestimonials] = useState<PublicTestimonial[]>([]);
  const [cms, setCms] = useState<Record<string, any>>({});

  const refresh = useCallback(async () => {
    try {
      const params = new URLSearchParams(window.location.search);
      const isPreview = params.get('preview') === 'cms';
      const res = await fetch(`/api/public/bootstrap${isPreview ? '?preview=cms' : ''}`, {
        credentials: 'include',
      });
      if (!res.ok) return;
      const data = await res.json();
      setPreviewMode(Boolean(data.previewMode));
      if (data.settings) setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
      if (Array.isArray(data.rooms) && data.rooms.length > 0) {
        setRooms(data.rooms);
        setLivePricingVerified(
          data.rooms.some((r: LiveRoom) => typeof r.pricePerNight === 'number' && r.pricePerNight > 0)
        );
      }
      if (Array.isArray(data.gallery) && data.gallery.length > 0) setGallery(data.gallery);
      if (Array.isArray(data.addons) && data.addons.length > 0) setAddons(data.addons);
      if (Array.isArray(data.promotions)) setPromotions(data.promotions);
      if (Array.isArray(data.testimonials)) setTestimonials(data.testimonials);
      if (data.cms) setCms(data.cms);
    } catch {
      // Keep static fallback seamlessly
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const formatMoney = useCallback(
    (amount: number) => formatMoneyWithCurrency(amount, settings.currency),
    [settings.currency]
  );

  return (
    <PublicSiteContext.Provider
      value={{
        loaded,
        livePricingVerified,
        previewMode,
        settings,
        rooms,
        gallery,
        addons,
        promotions,
        testimonials,
        cms,
        formatMoney,
        refresh,
      }}
    >
      {children}
    </PublicSiteContext.Provider>
  );
}

export function usePublicSite(): PublicSiteContextValue {
  return useContext(PublicSiteContext);
}
