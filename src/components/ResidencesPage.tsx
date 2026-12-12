import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Users, BedDouble, Maximize2, Check } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { Room, RoomCategory } from '../data/hotelData';
import { ResilientImage } from './ResilientImage';
import { useLanguage } from '../i18n/LanguageContext';
import { usePublicSite, LiveRoom } from '../context/PublicSiteContext';
import { LUXURY_COPY } from '../i18n/luxuryCopy';
import { Language } from '../i18n/translations';
import { NavSection } from './Navbar';

const APPLE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type SoltaneFilterKey = 'all' | 'single' | 'double';

interface ResidencesPageProps {
  initialCategory?: 'All' | RoomCategory;
  onSelectCategory?: (category: 'All' | RoomCategory) => void;
  onBookRoom: (room: Room | null, promoCode?: string) => void;
  onInspectRoom: (room: Room) => void;
  onBackHome: (section?: NavSection) => void;
}

const SOLTANE_ROOM_ORDER: { key: Exclude<SoltaneFilterKey, 'all'>; id: string; isPremium?: boolean }[] = [
  { key: 'single', id: 'deluxe-garden-view' },
  { key: 'double', id: 'courtyard-premier-king' },
];

const CATALOG_COPY: Record<
  Language,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    infoBar: string;
    directBadge: string;
    allLabel: string;
    tabs: Record<Exclude<SoltaneFilterKey, 'all'>, { label: string; number: string }>;
    notes: Record<SoltaneFilterKey, string>;
    bookBtn: string;
    detailsBtn: string;
    quickSwitch: string;
  }
> = {
  fr: {
    eyebrow: 'Collection Complète · Dar Diaf Bouchaoui',
    title: 'Nos Chambres',
    subtitle:
      'Découvrez nos deux catégories d’hébergement à Dar Diaf Bouchaoui, Alger — Single Bedroom et Double Bedroom — avec petit-déjeuner offert, Wi-Fi gratuit, 2 piscines, Centre Spa et réception 24h/24.',
    infoBar: 'Petit-Déjeuner Offert · Wi-Fi Gratuit · 2 Piscines & Spa · Réception 24h/24',
    directBadge: 'RÉSERVATION DIRECTE',
    allLabel: 'Toutes nos chambres',
    tabs: {
      single: { label: 'Single Bedroom', number: '1' },
      double: { label: 'Double Bedroom', number: '2' },
    },
    notes: {
      all: 'Deux catégories d’hébergement pensées pour répondre à vos envies de confort et de sérénité.',
      single: 'Single Bedroom — Confort & intimité, idéale pour les voyageurs en solo.',
      double: 'Double Bedroom — Espace & élégance pour un séjour raffiné à deux.',
    },
    bookBtn: 'Réserver cette chambre',
    detailsBtn: 'Détails',
    quickSwitch: 'Changer de catégorie',
  },
  en: {
    eyebrow: 'Complete Room Collection · Dar Diaf Bouchaoui',
    title: 'Our Bedrooms',
    subtitle:
      'Explore our two accommodation categories at Dar Diaf Bouchaoui, Algiers — Single Bedroom and Double Bedroom — with complimentary breakfast, free Wi-Fi, 2 pools, Spa Center, and 24/7 reception.',
    infoBar: 'Complimentary Breakfast · Free Wi-Fi · 2 Pools & Spa · 24/7 Reception',
    directBadge: 'DIRECT BOOKING',
    allLabel: 'All Rooms',
    tabs: {
      single: { label: 'Single Bedroom', number: '1' },
      double: { label: 'Double Bedroom', number: '2' },
    },
    notes: {
      all: 'Two accommodation categories thoughtfully crafted for comfort, relaxation, and elegance.',
      single: 'Single Bedroom — Comfort & privacy, tailored for solo travelers.',
      double: 'Double Bedroom — Space & elegance for a refined stay for two.',
    },
    bookBtn: 'Book this room',
    detailsBtn: 'Details',
    quickSwitch: 'Switch category',
  },
  ar: {
    eyebrow: 'مجموعة الغرف الكاملة · فندق دار الضياف بوشاوي',
    title: 'غرفنا',
    subtitle:
      'اكتشفوا فئتي الإقامة في فندق دار الضياف ببوشاوي 3، الجزائر — Single Bedroom و Double Bedroom — مع إفطار مجاني، واي فاي مجاني، مسبحين وسبا واستقبال 24/7.',
    infoBar: 'إفطار مجاني · واي فاي مجاني · مسبحان وسبا · استقبال 24/7',
    directBadge: 'حجز مباشر',
    allLabel: 'جميع الغرف',
    tabs: {
      single: { label: 'Single Bedroom', number: '1' },
      double: { label: 'Double Bedroom', number: '2' },
    },
    notes: {
      all: 'فئتان من الإقامة صُممتا بعناية لتلبية رغباتكم في الراحة والاسترخاء والأناقة.',
      single: 'Single Bedroom — راحة وخصوصية مثالية للمسافرين بمفردهم.',
      double: 'Double Bedroom — رحابة وأناقة لإقامة راقية لشخصين.',
    },
    bookBtn: 'احجز هذه الغرفة',
    detailsBtn: 'التفاصيل',
    quickSwitch: 'تغيير الفئة',
  },
};

export function ResidencesPage({
  onBookRoom,
  onInspectRoom,
  onBackHome,
}: ResidencesPageProps) {
  const [selectedFilter, setSelectedFilter] = useState<SoltaneFilterKey>('all');
  const prefersReducedMotion = useReducedMotion();
  const { t, language, localizeRoom } = useLanguage();
  const lx = LUXURY_COPY[language];
  const roomsLx = lx.rooms;
  const copy = CATALOG_COPY[language];
  const { rooms: liveRooms, livePricingVerified, formatMoney } = usePublicSite();

  // Strictly keep only our 3 Hotel Dar Diaf rooms in exact order
  const hotelRooms = useMemo(() => {
    const items: { key: Exclude<SoltaneFilterKey, 'all'>; rawRoom: LiveRoom; isPremium?: boolean }[] = [];
    for (const spec of SOLTANE_ROOM_ORDER) {
      const match = liveRooms.find((r) => r.id === spec.id);
      if (match) {
        items.push({ key: spec.key, rawRoom: match, isPremium: spec.isPremium });
      }
    }
    return items;
  }, [liveRooms]);

  const filteredItems = useMemo(
    () => (selectedFilter === 'all' ? hotelRooms : hotelRooms.filter((item) => item.key === selectedFilter)),
    [hotelRooms, selectedFilter]
  );

  const handleFilterChange = (next: SoltaneFilterKey) => {
    setSelectedFilter(next);
    const catalogTop = document.getElementById('residences-catalog-bar');
    if (catalogTop && window.scrollY > catalogTop.offsetTop + 60) {
      catalogTop.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const leadItem = filteredItems[0] ?? null;
  const remainingItems = filteredItems.slice(1);

  return (
    <div className="min-h-screen bg-[#EFE9DA] text-[#0F1B1B]">
      {/* Compact Editorial Burgundy Header */}
      <section
        id="residences-hero"
        className="bg-[#0F1B1B] text-[#F7F3E9] pt-24 sm:pt-28 pb-10 sm:pb-14 border-b border-white/[0.08]"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onBackHome('home');
              }}
              className="inline-flex items-center gap-2 text-xs font-medium text-[#D2B484] hover:text-[#E5CCA3] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
              <span>{roomsLx.backToHome}</span>
            </a>
            <span className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#C8C5BE]/80">
              {copy.eyebrow}
            </span>
          </div>

          <div className="mt-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h1 className="font-serif text-[2.25rem] sm:text-[3.1rem] lg:text-[3.5rem] font-normal text-[#F7F3E9] leading-[1.06] tracking-[-0.025em]">
                {copy.title}
              </h1>
              <p className="mt-3.5 text-[15px] sm:text-[16px] text-[#D6D2C9] leading-relaxed">
                {copy.subtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onBookRoom(null)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#D2B484] text-[#0F1B1B] text-[13px] font-semibold rounded-full hover:bg-[#E0C79C] transition-colors min-h-[48px] shrink-0"
            >
              <span>{t.hero.bookStay}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Complete Collection Body on Warm Stone (#EFE9DA) */}
      <section
        id="residences-catalog-bar"
        aria-labelledby="residences-list-label"
        className="py-10 sm:py-16 lg:py-20 scroll-mt-16 sm:scroll-mt-20"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          {/* Category Filter Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
            <div
              role="tablist"
              aria-label={copy.title}
              className="grid grid-cols-2 sm:inline-flex items-center gap-1 p-1 rounded-2xl sm:rounded-full bg-[#0F1B1B]/[0.06] w-full sm:w-auto"
            >
              <button
                type="button"
                role="tab"
                data-no-scale
                aria-selected={selectedFilter === 'all'}
                onClick={() => handleFilterChange('all')}
                className={`px-3.5 sm:px-4 py-2 text-[12px] sm:text-[12.5px] font-medium rounded-xl sm:rounded-full transition-all whitespace-nowrap shrink-0 min-h-[38px] tabular-nums text-center ${
                  selectedFilter === 'all'
                    ? 'bg-[#F7F3E9] text-[#0F1B1B] font-semibold shadow-[0_2px_10px_rgba(15, 27, 27,0.08)]'
                    : 'text-[#5A5751] hover:text-[#0F1B1B]'
                }`}
              >
                {copy.allLabel} <span className="opacity-55">({hotelRooms.length})</span>
              </button>

              {SOLTANE_ROOM_ORDER.map(({ key }) => {
                const active = selectedFilter === key;
                const tab = copy.tabs[key];
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    data-no-scale
                    aria-selected={active}
                    onClick={() => handleFilterChange(key)}
                    className={`px-3.5 sm:px-4 py-2 text-[12px] sm:text-[12.5px] font-medium rounded-xl sm:rounded-full transition-all whitespace-nowrap shrink-0 min-h-[38px] tabular-nums text-center ${
                      active
                        ? 'bg-[#F7F3E9] text-[#0F1B1B] font-semibold shadow-[0_2px_10px_rgba(15, 27, 27,0.08)]'
                        : 'text-[#5A5751] hover:text-[#0F1B1B]'
                    }`}
                  >
                    {tab.label} <span className="opacity-55">({tab.number})</span>
                  </button>
                );
              })}
            </div>

            <span className="hidden lg:inline-block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#9A7640]">
              {copy.directBadge}
            </span>
          </div>

          {/* Dynamic Category Guide + Inclusions Bar */}
          <div
            id="residences-list-label"
            className="mb-8 py-3 border-y border-[#0F1B1B]/[0.09] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[13px] sm:text-[13.5px] text-[#5B5852]"
          >
            <p>{copy.notes[selectedFilter]}</p>
            <p className="text-[11.5px] text-[#78746C] shrink-0">{copy.infoBar}</p>
          </div>

          {/* Lead Room Showcase */}
          {leadItem && (() => {
            const room = localizeRoom(leadItem.rawRoom);
            const showVerifiedRate = livePricingVerified && room.pricePerNight > 0;
            const isPremium = Boolean(leadItem.isPremium);
            return (
              <motion.article
                key={`catalog-lead-${room.id}`}
                initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: APPLE_EASE }}
                className={`group mb-7 grid grid-cols-1 lg:grid-cols-12 kl-card-light rounded-2xl overflow-hidden ${
                  isPremium
                    ? 'ring-1 ring-[#9A7640]/30 border-t-2 border-t-[#9A7640]'
                    : 'border border-[#0F1B1B]/[0.06]'
                }`}
              >
                <button
                  type="button"
                  data-no-scale
                  onClick={() => onInspectRoom(leadItem.rawRoom)}
                  aria-label={t.rooms.viewDetailsAria(room.name)}
                  className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[420px] w-full overflow-hidden bg-[#E9E4DB] text-start"
                >
                  <ResilientImage
                    src={room.image}
                    alt={`${room.name} — Hotel Dar Diaf`}
                    fallbackTitle={room.name}
                    loading="eager"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="absolute top-4 start-4">
                    <span
                      className={`px-3.5 py-1.5 backdrop-blur-md text-[11px] font-medium rounded-full ${
                        isPremium
                          ? 'bg-[#0F1B1B]/90 text-[#D2B484] border border-[#D2B484]/35'
                          : 'bg-[#0F1B1B]/82 text-[#F7F3E9]'
                      }`}
                    >
                      {room.categoryLabel}
                    </span>
                  </div>
                </button>

                <div className="lg:col-span-5 p-6 sm:p-8 lg:p-9 flex flex-col justify-between gap-6">
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#9A7640]">
                      {room.viewType}
                    </p>
                    <h2 className="mt-1.5 font-serif text-[26px] sm:text-[30px] text-[#0F1B1B] font-normal leading-[1.15] tracking-[-0.02em]">
                      {room.name}
                    </h2>

                    {showVerifiedRate && (
                      <div className="mt-3.5 flex items-baseline gap-2 tabular-nums">
                        <span dir="ltr" className="font-serif text-[26px] text-[#0F1B1B]">
                          {formatMoney(room.pricePerNight)}
                        </span>
                        <span className="text-xs text-[#78746C]">/ {t.rooms.perNight}</span>
                      </div>
                    )}

                    <p className="mt-3.5 text-[14.5px] leading-[1.68] text-[#5B5852]">
                      {room.shortDescription}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 py-3.5 border-y border-[#0F1B1B]/[0.08] text-[13px] text-[#3F3D38] tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-4 w-4 text-[#9A7640]" aria-hidden="true" />
                        <span>{t.rooms.guests(room.maxGuests)}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <BedDouble className="h-4 w-4 text-[#9A7640]" aria-hidden="true" />
                        <span>{room.beds}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Maximize2 className="h-3.5 w-3.5 text-[#9A7640]" aria-hidden="true" />
                        <span dir="ltr">{room.sizeSqm} m²</span>
                      </span>
                    </div>

                    <ul className="mt-4 space-y-1.5">
                      {room.amenities.slice(0, 4).map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-[13px] text-[#5B5852]">
                          <Check className="h-4 w-4 text-[#9A7640] mt-0.5 shrink-0" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onBookRoom(leadItem.rawRoom)}
                      className="flex-1 py-3 px-5 bg-[#0F1B1B] text-[#F7F3E9] text-[13px] font-semibold rounded-full hover:bg-[#26262C] transition-colors whitespace-nowrap min-h-[46px]"
                    >
                      {copy.bookBtn}
                    </button>
                    <button
                      type="button"
                      data-no-scale
                      onClick={() => onInspectRoom(leadItem.rawRoom)}
                      className="inline-flex items-center justify-center gap-1.5 px-5 py-3 bg-[#0F1B1B]/[0.05] text-[#0F1B1B] text-[13px] font-medium rounded-full hover:bg-[#0F1B1B]/[0.1] transition-colors whitespace-nowrap min-h-[46px]"
                    >
                      <span>{copy.detailsBtn}</span>
                      <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })()}

          {/* Remaining 2 Rooms Grid */}
          {remainingItems.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-7">
              {remainingItems.map((item, idx) => {
                const room = localizeRoom(item.rawRoom);
                const showVerifiedRate = livePricingVerified && room.pricePerNight > 0;
                const isPremium = Boolean(item.isPremium);
                return (
                  <motion.article
                    key={room.id}
                    initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{
                      duration: 0.55,
                      delay: prefersReducedMotion ? 0 : (idx % 2) * 0.06,
                      ease: APPLE_EASE,
                    }}
                    className={`group flex flex-col kl-card-light rounded-2xl overflow-hidden transition-shadow duration-300 hover:shadow-[0_26px_58px_-28px_rgba(15, 27, 27,0.22)] ${
                      isPremium
                        ? 'ring-1 ring-[#9A7640]/30 border-t-2 border-t-[#9A7640]'
                        : 'border border-[#0F1B1B]/[0.06]'
                    }`}
                  >
                    <button
                      type="button"
                      data-no-scale
                      onClick={() => onInspectRoom(item.rawRoom)}
                      aria-label={t.rooms.viewDetailsAria(room.name)}
                      className="relative aspect-[16/10] w-full overflow-hidden bg-[#E9E4DB] text-start focus-visible:outline-none"
                    >
                      <ResilientImage
                        src={room.image}
                        alt={`${room.name} — Hotel Dar Diaf`}
                        fallbackTitle={room.name}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                      <div className="absolute top-3.5 start-3.5">
                        <span
                          className={`px-3 py-1 backdrop-blur-md text-[11px] font-medium rounded-full ${
                            isPremium
                              ? 'bg-[#0F1B1B]/90 text-[#D2B484] border border-[#D2B484]/35'
                              : 'bg-[#0F1B1B]/82 text-[#F7F3E9]'
                          }`}
                        >
                          {room.categoryLabel}
                        </span>
                      </div>
                    </button>

                    <div className="flex flex-1 flex-col p-6 sm:p-7">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-[10.5px] font-semibold tracking-[0.16em] uppercase text-[#9A7640]">
                            {room.viewType}
                          </p>
                          <h3 className="mt-1 font-serif text-[22px] sm:text-[24px] leading-snug text-[#0F1B1B] font-normal tracking-[-0.015em]">
                            {room.name}
                          </h3>
                        </div>
                        {showVerifiedRate && (
                          <div className="text-end shrink-0 tabular-nums">
                            <p dir="ltr" className="font-serif text-[22px] leading-none text-[#0F1B1B]">
                              {formatMoney(room.pricePerNight)}
                            </p>
                            <p className="mt-1 text-[11px] text-[#78746C]">
                              / {t.rooms.perNight}
                            </p>
                          </div>
                        )}
                      </div>

                      <p className="mt-3 text-[14px] leading-[1.65] text-[#5B5852]">
                        {room.shortDescription}
                      </p>

                      <div className="mt-4 pt-3.5 border-t border-[#0F1B1B]/[0.08] flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[#45423D] tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 text-[#9A7640]" aria-hidden="true" />
                          {t.rooms.guests(room.maxGuests)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <BedDouble className="h-3.5 w-3.5 text-[#9A7640]" aria-hidden="true" />
                          {room.beds}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Maximize2 className="h-3.5 w-3.5 text-[#9A7640]" aria-hidden="true" />
                          <span dir="ltr">{room.sizeSqm} m²</span>
                        </span>
                      </div>

                      <div className="mt-auto pt-5 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onBookRoom(item.rawRoom)}
                          className="flex-1 py-2.5 px-5 bg-[#0F1B1B] text-[#F7F3E9] text-[13px] font-semibold rounded-full hover:bg-[#26262C] transition-colors whitespace-nowrap min-h-[44px]"
                        >
                          {copy.bookBtn}
                        </button>
                        <button
                          type="button"
                          data-no-scale
                          onClick={() => onInspectRoom(item.rawRoom)}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#0F1B1B]/[0.05] text-[#0F1B1B] text-[13px] font-medium rounded-full hover:bg-[#0F1B1B]/[0.1] transition-colors whitespace-nowrap min-h-[44px]"
                        >
                          <span>{copy.detailsBtn}</span>
                          <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}

          {/* Bottom Category Switcher & Cross-Site Wayfinding */}
          <div className="mt-14 pt-10 border-t border-[#0F1B1B]/[0.1] flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#9A7640]">
                {copy.quickSwitch}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-no-scale
                  onClick={() => handleFilterChange('all')}
                  className={`px-4 py-2 text-xs font-medium rounded-full transition-colors tabular-nums ${
                    selectedFilter === 'all'
                      ? 'bg-[#0F1B1B] text-[#F7F3E9] font-semibold'
                      : 'bg-[#F7F3E9] text-[#45423D] border border-[#0F1B1B]/[0.08] hover:border-[#0F1B1B]/30'
                  }`}
                >
                  {copy.allLabel} ({hotelRooms.length})
                </button>
                {SOLTANE_ROOM_ORDER.map(({ key }) => {
                  const active = selectedFilter === key;
                  const tab = copy.tabs[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      data-no-scale
                      onClick={() => handleFilterChange(key)}
                      className={`px-4 py-2 text-xs font-medium rounded-full transition-colors tabular-nums ${
                        active
                          ? 'bg-[#0F1B1B] text-[#F7F3E9] font-semibold'
                          : 'bg-[#F7F3E9] text-[#45423D] border border-[#0F1B1B]/[0.08] hover:border-[#0F1B1B]/30'
                      }`}
                    >
                      {tab.label} ({tab.number})
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#5B5852]">
              <button
                type="button"
                data-no-scale
                onClick={() => onBackHome('services')}
                className="px-3.5 py-2 rounded-full bg-[#F7F3E9] border border-[#0F1B1B]/[0.08] hover:text-[#0F1B1B] transition-colors"
              >
                {lx.navServices}
              </button>
              <button
                type="button"
                data-no-scale
                onClick={() => onBackHome('dining')}
                className="px-3.5 py-2 rounded-full bg-[#F7F3E9] border border-[#0F1B1B]/[0.08] hover:text-[#0F1B1B] transition-colors"
              >
                {lx.navDining}
              </button>
              <button
                type="button"
                data-no-scale
                onClick={() => onBackHome('gallery')}
                className="px-3.5 py-2 rounded-full bg-[#F7F3E9] border border-[#0F1B1B]/[0.08] hover:text-[#0F1B1B] transition-colors"
              >
                {t.nav.gallery}
              </button>
              <button
                type="button"
                data-no-scale
                onClick={() => onBackHome('location')}
                className="px-3.5 py-2 rounded-full bg-[#F7F3E9] border border-[#0F1B1B]/[0.08] hover:text-[#0F1B1B] transition-colors"
              >
                {lx.navLocation}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
