import { useMemo, useState } from 'react';
import { ArrowRight, Users, BedDouble, Maximize2, Tag } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { Room, RoomCategory } from '../data/hotelData';
import { ResilientImage } from './ResilientImage';
import { ScrollReveal, SwipeLine, SWIPE_VIEWPORT } from './ScrollReveal';
import { useLanguage } from '../i18n/LanguageContext';
import { usePublicSite, LiveRoom } from '../context/PublicSiteContext';
import { LUXURY_COPY } from '../i18n/luxuryCopy';
import { Language } from '../i18n/translations';

const APPLE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface RoomsSectionProps {
  onBookRoom: (room: Room, promoCode?: string) => void;
  onInspectRoom: (room: Room) => void;
  onExploreAllResidences: (category?: 'All' | RoomCategory) => void;
}

type HotelRoomTierKey = 'single' | 'double';

interface RoomTierCopy {
  categoryBadge: string;
  chipLabel: string;
  chipNumber: string;
  eyebrow: string;
  title: string;
  description: string;
  isPremium?: boolean;
}

interface RoomsSectionLocaleCopy {
  chapter: string;
  heading: string;
  subtitle: string;
  infoBarLeft: string;
  infoBarRight: string;
  startingFrom: string;
  perNight: string;
  bookBtn: string;
  detailsBtn: string;
  bottomCta: string;
  bottomSupport: string;
  tiers: Record<HotelRoomTierKey, RoomTierCopy>;
}

const SOLTANE_ROOMS_COPY: Record<Language, RoomsSectionLocaleCopy> = {
  fr: {
    chapter: '02 · Chambres',
    heading: 'Nos Chambres',
    subtitle:
      'Découvrez nos deux catégories d’hébergement à Dar Diaf Bouchaoui, pensées pour votre confort et votre sérénité.',
    infoBarLeft: 'Petit-Déjeuner Offert · Wi-Fi Gratuit · 2 Piscines & Spa · Réception 24h/24',
    infoBarRight: 'RÉSERVATION DIRECTE',
    startingFrom: 'Dès',
    perNight: 'Nuit',
    bookBtn: 'Réserver cette chambre',
    detailsBtn: 'Détails',
    bottomCta: 'Découvrir toutes nos chambres',
    bottomSupport: 'Trouvez l’hébergement qui correspond à votre séjour.',
    tiers: {
      single: {
        categoryBadge: 'Single Bedroom',
        chipLabel: 'Single Bedroom',
        chipNumber: '1',
        eyebrow: 'CONFORT & INTIMITÉ',
        title: 'Single Bedroom',
        description:
          'Une chambre lumineuse et fonctionnelle avec plafond orné, douche moderne et calme absolu pour les séjours en solo.',
      },
      double: {
        categoryBadge: 'Double Bedroom',
        chipLabel: 'Double Bedroom',
        chipNumber: '2',
        eyebrow: 'ESPACE & ÉLÉGANCE',
        title: 'Double Bedroom',
        description:
          'Un espace raffiné offrant grand lit double en bois massif, calme et sérénité pour un séjour à deux à Bouchaoui 3.',
      },
    },
  },
  en: {
    chapter: '02 · Rooms',
    heading: 'Our Bedrooms',
    subtitle:
      'Discover our two accommodation categories at Dar Diaf Bouchaoui, crafted for comfort, calm, and elegance.',
    infoBarLeft: 'Complimentary Breakfast · Free Wi-Fi · 2 Pools & Spa · 24/7 Reception',
    infoBarRight: 'DIRECT BOOKING',
    startingFrom: 'From',
    perNight: 'Night',
    bookBtn: 'Book this room',
    detailsBtn: 'Details',
    bottomCta: 'Explore all our rooms',
    bottomSupport: 'Find the accommodation that best suits your stay.',
    tiers: {
      single: {
        categoryBadge: 'Single Bedroom',
        chipLabel: 'Single Bedroom',
        chipNumber: '1',
        eyebrow: 'COMFORT & PRIVACY',
        title: 'Single Bedroom',
        description:
          'A bright, thoughtfully appointed single bedroom with ornate ceiling detailing and modern walk-in shower for solo and business travelers.',
      },
      double: {
        categoryBadge: 'Double Bedroom',
        chipLabel: 'Double Bedroom',
        chipNumber: '2',
        eyebrow: 'SPACE & ELEGANCE',
        title: 'Double Bedroom',
        description:
          'A refined double bedroom offering a carved wood double bed, quiet serenity, and comfort for a stay for two in Bouchaoui 3.',
      },
    },
  },
  ar: {
    chapter: '02 · الغرف',
    heading: 'غرفنا',
    subtitle:
      'اكتشفوا فئتي الإقامة في فندق دار الضياف بوشاوي، المصممتين بعناية للراحة والهدوء والأناقة.',
    infoBarLeft: 'إفطار مجاني · واي فاي مجاني · مسبحان وسبا · استقبال 24/7',
    infoBarRight: 'حجز مباشر',
    startingFrom: 'ابتداءً من',
    perNight: 'لليلة',
    bookBtn: 'احجز هذه الغرفة',
    detailsBtn: 'التفاصيل',
    bottomCta: 'استكشف جميع غرفنا',
    bottomSupport: 'اختر الإقامة التي تناسب رحلتك.',
    tiers: {
      single: {
        categoryBadge: 'Single Bedroom',
        chipLabel: 'غرفة فردية',
        chipNumber: '1',
        eyebrow: 'راحة وخصوصية',
        title: 'Single Bedroom',
        description: 'غرفة فردية مشرقة وأنيقة مع سقف مزخرف وحمام عصري، مثالية للمسافرين بمفردهم.',
      },
      double: {
        categoryBadge: 'Double Bedroom',
        chipLabel: 'غرفة مزدوجة',
        chipNumber: '2',
        eyebrow: 'رحابة وأناقة',
        title: 'Double Bedroom',
        description: 'غرفة مزدوجة راقية توفر الراحة والسكينة لإقامة مثالية لشخصين في بوشاوي 3.',
      },
    },
  },
};

const TIER_ORDER: HotelRoomTierKey[] = ['single', 'double'];

export function RoomsSection({
  onBookRoom,
  onInspectRoom,
  onExploreAllResidences,
}: RoomsSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const { t, language, localizeRoom } = useLanguage();
  const copy = SOLTANE_ROOMS_COPY[language];
  const offersCopy = LUXURY_COPY[language].offers;
  const { rooms: liveRooms, livePricingVerified, promotions, formatMoney } = usePublicSite();

  const [activeTier, setActiveTier] = useState<'all' | HotelRoomTierKey>('all');

  // Map the 3 hotel room tiers to real live PMS rooms so booking & detail modals work seamlessly
  const showcaseRooms = useMemo(() => {
    const usedIds = new Set<string>();
    const pickRoomByIdOrCategory = (preferredId: string, fallbackCategories: RoomCategory[]): LiveRoom | undefined => {
      const exact = liveRooms.find((r) => r.id === preferredId && !usedIds.has(r.id));
      if (exact) {
        usedIds.add(exact.id);
        return exact;
      }
      const byCat = liveRooms.find((r) => !usedIds.has(r.id) && fallbackCategories.includes(r.category));
      if (byCat) {
        usedIds.add(byCat.id);
        return byCat;
      }
      const fallback = liveRooms.find((r) => !usedIds.has(r.id));
      if (fallback) {
        usedIds.add(fallback.id);
        return fallback;
      }
      return liveRooms[0];
    };

    const withImage = (room: LiveRoom | undefined, imgUrl?: string): LiveRoom | undefined => {
      if (!room || !imgUrl) return room;
      return { ...room, image: imgUrl };
    };

    const singleRoom = withImage(
      pickRoomByIdOrCategory('deluxe-garden-view', ['Deluxe']),
      '/assets/media/dardiaf-single-1.jpg'
    );
    const doubleRoom = withImage(
      pickRoomByIdOrCategory('courtyard-premier-king', ['Deluxe']),
      '/assets/media/dardiaf-double-1.jpg'
    );

    const mapped: { key: HotelRoomTierKey; rawRoom: LiveRoom; tier: RoomTierCopy }[] = [];
    if (singleRoom) mapped.push({ key: 'single', rawRoom: singleRoom, tier: copy.tiers.single });
    if (doubleRoom) mapped.push({ key: 'double', rawRoom: doubleRoom, tier: copy.tiers.double });
    return mapped;
  }, [liveRooms, copy.tiers]);

  const visibleRooms = useMemo(
    () => (activeTier === 'all' ? showcaseRooms : showcaseRooms.filter((item) => item.key === activeTier)),
    [showcaseRooms, activeTier]
  );

  const handleToggleFilter = (tierKey: HotelRoomTierKey) => {
    setActiveTier((prev) => (prev === tierKey ? 'all' : tierKey));
  };

  return (
    <section
      id="rooms"
      aria-labelledby="rooms-heading"
      className="bg-[#EFE9DA] text-[#0F1B1B] py-14 sm:py-24 lg:py-32 scroll-mt-16 sm:scroll-mt-20 border-t border-[#0F1B1B]/[0.07] overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* 1. Section Header + Functional Category Filter Chips */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-7">
          <ScrollReveal direction="left" distance={44} className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#9A7640]">
              {copy.chapter}
            </p>
            <h2
              id="rooms-heading"
              className="mt-2.5 font-serif text-[2rem] sm:text-[2.7rem] lg:text-[3.1rem] font-normal text-[#0F1B1B] tracking-[-0.025em] leading-[1.08]"
            >
              {copy.heading}
            </h2>
            <p className="mt-3 text-[15px] sm:text-[16px] text-[#5B5852] leading-relaxed">
              {copy.subtitle}
            </p>
          </ScrollReveal>

          {/* Functional Filter Chips — Swipe in from right */}
          <ScrollReveal
            direction="right"
            distance={44}
            delay={0.08}
            className="flex flex-wrap items-center gap-2 shrink-0"
          >
            <div role="group" aria-label={copy.heading} className="flex flex-wrap items-center gap-2">
            {TIER_ORDER.map((tierKey) => {
              const tier = copy.tiers[tierKey];
              const isActive = activeTier === tierKey;
              return (
                <button
                  key={tierKey}
                  type="button"
                  data-no-scale
                  aria-pressed={isActive}
                  onClick={() => handleToggleFilter(tierKey)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-[12px] font-medium transition-colors tabular-nums ${
                    isActive
                      ? 'bg-[#0F1B1B] text-[#F7F3E9] border-[#0F1B1B]'
                      : 'bg-white/85 border-[#0F1B1B]/[0.09] text-[#3F3D38] hover:bg-[#0F1B1B] hover:text-[#F7F3E9] hover:border-[#0F1B1B]'
                  }`}
                >
                  <span>{tier.chipLabel}</span>
                  <span className={isActive ? 'text-[#D2B484]' : 'opacity-55'}>
                    ({tier.chipNumber})
                  </span>
                </button>
              );
            })}
            </div>
          </ScrollReveal>
        </div>

        {/* 2. Minimalist Information Bar with Animated Hairline */}
        <div className="mb-8 sm:mb-10">
          <SwipeLine className="h-px w-full bg-[#0F1B1B]/[0.11]" />
          <ScrollReveal
            direction="up"
            distance={18}
            duration={0.6}
            className="py-3 flex flex-wrap items-center justify-between gap-2 text-[12.5px] sm:text-[13px] text-[#5B5852]"
          >
            <span>{copy.infoBarLeft}</span>
            <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#9A7640]">
              {copy.infoBarRight}
            </span>
          </ScrollReveal>
          <SwipeLine delay={0.08} className="h-px w-full bg-[#0F1B1B]/[0.11]" />
        </div>

        {/* 3. Hotel Room Cards — Opposing Smooth Swipe-In Reveal */}
        <div
          className={
            visibleRooms.length === 1
              ? 'grid grid-cols-1 max-w-md mx-auto gap-6 lg:gap-7'
              : 'grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto'
          }
        >
          {visibleRooms.map(({ key, rawRoom, tier }, idx) => {
            const room = localizeRoom(rawRoom);
            const showVerifiedRate = livePricingVerified && room.pricePerNight > 0;
            const isPremium = Boolean(tier.isPremium);
            const swipeX = visibleRooms.length === 1 ? 0 : idx % 2 === 0 ? -48 : 48;

            return (
              <motion.article
                key={key}
                layout
                initial={
                  prefersReducedMotion
                    ? { opacity: 1, x: 0, y: 0, scale: 1 }
                    : { opacity: 0, x: swipeX, y: 24, scale: 0.97 }
                }
                whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                viewport={SWIPE_VIEWPORT}
                transition={{
                  duration: 0.78,
                  delay: prefersReducedMotion ? 0 : idx * 0.1,
                  ease: APPLE_EASE,
                }}
                className={`group flex flex-col h-full kl-card-light rounded-2xl overflow-hidden transition-shadow duration-300 hover:shadow-[0_26px_58px_-28px_rgba(15, 27, 27,0.22)] ${
                  isPremium
                    ? 'ring-1 ring-[#9A7640]/30 border-t-2 border-t-[#9A7640]'
                    : 'border border-[#0F1B1B]/[0.06]'
                }`}
              >
                {/* Upper Room Photograph + Dark Category Badge */}
                <button
                  type="button"
                  data-no-scale
                  onClick={() => onInspectRoom(rawRoom)}
                  aria-label={t.rooms.viewDetailsAria(tier.title)}
                  className="relative aspect-[16/10] w-full overflow-hidden bg-[#E9E4DB] text-start focus-visible:outline-none shrink-0"
                >
                  <ResilientImage
                    src={room.image}
                    alt={`${tier.title} — Hotel Dar Diaf`}
                    fallbackTitle={tier.title}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="absolute top-3.5 start-3.5">
                    <span
                      className={`inline-flex items-center px-3 py-1 backdrop-blur-md text-[11px] font-medium rounded-full ${
                        isPremium
                          ? 'bg-[#0F1B1B]/90 text-[#D2B484] border border-[#D2B484]/35'
                          : 'bg-[#0F1B1B]/82 text-[#F7F3E9]'
                      }`}
                    >
                      {tier.categoryBadge}
                    </span>
                  </div>
                </button>

                {/* Card Content */}
                <div className="flex flex-1 flex-col p-5 sm:p-6 lg:p-7">
                  <div>
                    <p className="text-[10.5px] font-semibold tracking-[0.16em] uppercase text-[#9A7640]">
                      {tier.eyebrow}
                    </p>
                    <h3 className="mt-1.5 font-serif text-[23px] sm:text-[24px] leading-snug text-[#0F1B1B] font-normal tracking-[-0.015em]">
                      {tier.title}
                    </h3>
                    <p className="mt-2 text-[13.5px] sm:text-[14px] text-[#5B5852] leading-[1.6] min-h-[2.8rem]">
                      {tier.description}
                    </p>

                    <div className="mt-4 flex items-baseline gap-1.5 tabular-nums">
                      <span className="text-[11.5px] font-medium text-[#78746C]">
                        {copy.startingFrom}
                      </span>
                      <span dir="ltr" className="font-serif text-[22px] leading-none text-[#0F1B1B]">
                        {showVerifiedRate ? formatMoney(room.pricePerNight) : '[PRIX] DZD'}
                      </span>
                      <span className="text-[11.5px] text-[#78746C]">/ {copy.perNight}</span>
                    </div>
                  </div>

                  {/* Compact Horizontal Specifications Row */}
                  <div className="mt-4 pt-3.5 border-t border-[#0F1B1B]/[0.08] flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] text-[#45423D] tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-[#9A7640] shrink-0" aria-hidden="true" />
                      {room.maxGuests > 0 ? t.rooms.guests(room.maxGuests) : '[CAPACITÉ]'}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <BedDouble className="h-3.5 w-3.5 text-[#9A7640] shrink-0" aria-hidden="true" />
                      {room.beds || '[TYPE DE LIT]'}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Maximize2 className="h-3.5 w-3.5 text-[#9A7640] shrink-0" aria-hidden="true" />
                      <span dir="ltr">{room.sizeSqm > 0 ? `${room.sizeSqm} m²` : '[SURFACE] m²'}</span>
                    </span>
                  </div>

                  {/* Bottom Aligned Actions */}
                  <div className="mt-auto pt-5 flex flex-col min-[380px]:flex-row items-stretch min-[380px]:items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onBookRoom(rawRoom)}
                      className="flex-1 py-2.5 px-4 bg-[#0F1B1B] text-[#F7F3E9] text-[13px] font-semibold rounded-full hover:bg-[#26262C] transition-colors whitespace-nowrap min-h-[44px]"
                    >
                      {copy.bookBtn}
                    </button>
                    <button
                      type="button"
                      data-no-scale
                      onClick={() => onInspectRoom(rawRoom)}
                      className="inline-flex items-center justify-center gap-1 px-4 py-2.5 bg-[#0F1B1B]/[0.05] text-[#0F1B1B] text-[13px] font-medium rounded-full hover:bg-[#0F1B1B]/[0.1] transition-colors whitespace-nowrap min-h-[44px]"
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

        {/* 5. Centered Bottom CTA */}
        <div className="mt-10 sm:mt-12 flex flex-col items-center text-center gap-3">
          <a
            href="/residences"
            onClick={(e) => {
              e.preventDefault();
              onExploreAllResidences('All');
            }}
            className="inline-flex items-center justify-center gap-2.5 px-8 py-3.5 bg-[#0F1B1B] text-[#F7F3E9] text-[13.5px] font-semibold rounded-full shadow-[0_12px_32px_-12px_rgba(15, 27, 27,0.35)] hover:bg-[#26262C] transition-colors min-h-[50px]"
          >
            <span>{copy.bottomCta}</span>
            <ArrowRight className="h-4 w-4 text-[#D2B484] rtl:rotate-180" aria-hidden="true" />
          </a>
          <p className="text-[12.5px] text-[#6B6760]">
            {copy.bottomSupport}
          </p>
        </div>

        {/* Active Direct-Booking Promotions Strip (preserved for live Admin PMS offers) */}
        {promotions.length > 0 && (
          <div className="mt-16 pt-12 border-t border-[#0F1B1B]/[0.09]">
            <div className="mb-7">
              <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#9A7640]">
                {offersCopy.chapter}
              </p>
              <h3 className="mt-2 font-serif text-2xl sm:text-3xl text-[#0F1B1B] font-normal">
                {offersCopy.title}
              </h3>
              <p className="mt-1.5 text-[14.5px] text-[#5B5852]">{offersCopy.subtitle}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {promotions.map((promo) => (
                <article
                  key={promo.id}
                  className="kl-card-light rounded-2xl overflow-hidden flex flex-col sm:flex-row"
                >
                  {promo.image && (
                    <div className="sm:w-44 h-44 sm:h-auto bg-[#E9E4DB] shrink-0">
                      <ResilientImage
                        src={promo.image}
                        alt={promo.title}
                        fallbackTitle={promo.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#9A7640]/10 text-[11px] font-mono font-semibold text-[#8A6732]">
                          <Tag className="h-3 w-3" aria-hidden="true" />
                          {promo.code}
                        </span>
                        <span className="text-xs font-semibold text-emerald-700">
                          {promo.discountType === 'percentage'
                            ? `${promo.discountValue}% ${offersCopy.offLabel}`
                            : `${formatMoney(promo.discountValue)} ${offersCopy.offLabel}`}
                        </span>
                      </div>
                      <h4 className="mt-2.5 font-serif text-xl text-[#0F1B1B] font-normal">
                        {promo.title}
                      </h4>
                      {promo.description && (
                        <p className="mt-1.5 text-[13.5px] text-[#5B5852] leading-relaxed">
                          {promo.description}
                        </p>
                      )}
                      <p dir="ltr" className="mt-2 text-xs text-[#78746C] tabular-nums">
                        {offersCopy.validThrough} {promo.endDate}
                      </p>
                    </div>
                    <div>
                      <button
                        type="button"
                        onClick={() => onBookRoom(liveRooms[0], promo.code)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0F1B1B] text-[#F7F3E9] text-xs font-semibold rounded-full hover:bg-[#26262C] transition-colors"
                      >
                        <span>{offersCopy.reserveWithOffer}</span>
                        <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
