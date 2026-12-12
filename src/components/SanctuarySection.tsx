import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion, useInView, useReducedMotion, PanInfo } from 'motion/react';
import { ResilientImage } from './ResilientImage';
import { ScrollReveal, SWIPE_VIEWPORT } from './ScrollReveal';
import { useLanguage } from '../i18n/LanguageContext';
import { LUXURY_COPY } from '../i18n/luxuryCopy';
import { Language } from '../i18n/translations';

const APPLE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface DynamicServiceItem {
  id: 'restaurant' | 'pool' | 'spa';
  image: string;
  chipLabel: string;
  title: string;
  subtitle: string;
}

const SERVICE_IMAGES: Record<DynamicServiceItem['id'], string> = {
  restaurant: '/assets/media/dardiaf-sanctuary-restaurant.jpg?v=2',
  pool: '/assets/media/dardiaf-sanctuary-pool.jpg',
  spa: '/assets/media/dardiaf-sanctuary-spa.jpg',
};

const DYNAMIC_SERVICES: Record<Language, DynamicServiceItem[]> = {
  en: [
    {
      id: 'restaurant',
      image: SERVICE_IMAGES.restaurant,
      chipLabel: 'Restaurant',
      title: 'Restaurant Maninine',
      subtitle: 'Authentic Algerian & Mediterranean dining, fresh pastry counter, breakfast, and garden terrace.',
    },
    {
      id: 'pool',
      image: SERVICE_IMAGES.pool,
      chipLabel: 'Swimming Pools',
      title: '2 Swimming Pools — Indoor & Outdoor',
      subtitle: 'Enjoy both our tranquil indoor pool and sunlit covered garden pool surrounded by lush greenery.',
    },
    {
      id: 'spa',
      image: SERVICE_IMAGES.spa,
      chipLabel: 'Spa & Wellness',
      title: 'Spa & Wellness Center',
      subtitle: 'Dedicated Spa Center with hydrotherapy and relaxation treatments for complete renewal.',
    },
  ],
  fr: [
    {
      id: 'restaurant',
      image: SERVICE_IMAGES.restaurant,
      chipLabel: 'Restaurant',
      title: 'Restaurant Maninine',
      subtitle: 'Cuisine algérienne authentique et méditerranéenne, comptoir pâtisserie, jardin et terrasse.',
    },
    {
      id: 'pool',
      image: SERVICE_IMAGES.pool,
      chipLabel: 'Piscines',
      title: '2 Piscines — Intérieure & Extérieure',
      subtitle: 'Profitez de nos deux piscines (intérieure et extérieure) bordées par notre jardin verdoyant.',
    },
    {
      id: 'spa',
      image: SERVICE_IMAGES.spa,
      chipLabel: 'Spa',
      title: 'Centre Spa & Bien-être',
      subtitle: 'Un Centre Spa dédié à la détente absolue, aux soins d’hydrothérapie et au bien-être.',
    },
  ],
  ar: [
    {
      id: 'restaurant',
      image: SERVICE_IMAGES.restaurant,
      chipLabel: 'المطعم',
      title: 'مطعم مانينين (Maninine)',
      subtitle: 'مأكولات جزائرية تقليدية ومتوسطية، ركن حلويات طازجة، حديقة وتراس هادئ.',
    },
    {
      id: 'pool',
      image: SERVICE_IMAGES.pool,
      chipLabel: 'المسبح',
      title: 'مسبحان — داخلي وخارجي',
      subtitle: 'استمتعوا بمسبحين رائعين (مسبح داخلي ومسبح خارجي) وسط أجواء خضراء مريحة.',
    },
    {
      id: 'spa',
      image: SERVICE_IMAGES.spa,
      chipLabel: 'السبا',
      title: 'مركز السبا والعافية',
      subtitle: 'مركز سبا متكامل للعناية والاسترخاء وجلسات الاستجمام المائي.',
    },
  ],
};

const slideVariants = {
  enter: (direction: number) => ({
    x: direction >= 0 ? 56 : -56,
    opacity: 0,
    scale: 1.03,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? -56 : 56,
    opacity: 0,
    scale: 0.98,
  }),
};

export function SanctuarySection() {
  const prefersReducedMotion = useReducedMotion();
  const { language, isRtl } = useLanguage();
  const lx = LUXURY_COPY[language].sanctuary;
  const services = DYNAMIC_SERVICES[language];

  const sectionRef = useRef<HTMLElement | null>(null);
  const isSectionInView = useInView(sectionRef, { amount: 0.25 });
  const [[activeIdx, direction], setSlideState] = useState<[number, number]>([0, 1]);
  const [autoPaused, setAutoPaused] = useState(false);

  const goToIndex = useCallback(
    (nextIndex: number, explicitDirection?: number) => {
      const clamped = ((nextIndex % services.length) + services.length) % services.length;
      setSlideState(([prev]) => {
        if (clamped === prev) return [prev, 0];
        const dir = explicitDirection ?? (clamped > prev ? 1 : -1);
        return [clamped, dir];
      });
    },
    [services.length]
  );

  const handlePrev = useCallback(() => {
    goToIndex(activeIdx - 1, -1);
  }, [activeIdx, goToIndex]);

  const handleNext = useCallback(() => {
    goToIndex(activeIdx + 1, 1);
  }, [activeIdx, goToIndex]);

  // Smooth automatic swipe cadence while the section is visible on screen
  useEffect(() => {
    if (prefersReducedMotion || autoPaused || !isSectionInView) return;
    const timer = window.setInterval(() => {
      setSlideState(([prev]) => [(prev + 1) % services.length, 1]);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, autoPaused, isSectionInView, services.length]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const swipeThreshold = 42;
    const offset = isRtl ? -info.offset.x : info.offset.x;
    const velocity = isRtl ? -info.velocity.x : info.velocity.x;
    if (offset < -swipeThreshold || velocity < -300) {
      handleNext();
    } else if (offset > swipeThreshold || velocity > 300) {
      handlePrev();
    }
  };

  const activeService = services[activeIdx] ?? services[0];

  return (
    <section
      ref={sectionRef}
      id="sanctuary"
      aria-labelledby="sanctuary-heading"
      className="relative bg-[#F7F3E9] text-[#0F1B1B] py-14 sm:py-24 lg:py-32 scroll-mt-16 sm:scroll-mt-20 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Sunlit Alabaster Editorial Diptych */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Narrative Column (5 cols) — Smooth swipe from left */}
          <ScrollReveal
            direction="left"
            distance={48}
            duration={0.78}
            className="lg:col-span-5 space-y-5"
          >
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#9A7640]">
              {lx.chapter}
            </p>

            <h2
              id="sanctuary-heading"
              className="font-serif text-[1.95rem] sm:text-[2.6rem] lg:text-[2.95rem] font-normal text-[#0F1B1B] leading-[1.09] tracking-[-0.025em]"
            >
              {lx.title}
            </h2>

            <p className="font-serif text-[17px] sm:text-[19.5px] text-[#7A5D2F] leading-[1.52] italic">
              {lx.lead}
            </p>

            <div className="space-y-3 text-[14.5px] sm:text-[15.5px] text-[#55524C] leading-[1.72]">
              {lx.body.split('\n\n').map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <p className="pt-4 border-t border-[#0F1B1B]/[0.09] text-[13px] sm:text-[13.5px] italic text-[#6B6760] leading-relaxed">
              {lx.quote}
            </p>
          </ScrollReveal>

          {/* Modern Gesture-Driven & Auto-Swiping Editorial Carousel (7 cols) */}
          <ScrollReveal
            direction="right"
            distance={48}
            delay={0.08}
            duration={0.82}
            className="lg:col-span-7 min-w-0"
          >
            <div
              onMouseEnter={() => setAutoPaused(true)}
              onMouseLeave={() => setAutoPaused(false)}
              onTouchStart={() => setAutoPaused(true)}
            >
            {/* Top Segmented Pill Selector + Sleek Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 mb-4">
              <div
                role="tablist"
                aria-label={lx.title}
                className="inline-flex items-center gap-0.5 sm:gap-1 p-1 rounded-full bg-[#EFE9DA] border border-[#0F1B1B]/[0.08] max-w-full overflow-x-auto kl-no-scrollbar"
              >
                {services.map((service, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={service.id}
                      type="button"
                      role="tab"
                      data-no-scale
                      aria-selected={isActive}
                      onClick={() => goToIndex(idx)}
                      className={`relative px-3 sm:px-4 py-1.5 rounded-full text-[11.5px] sm:text-[12px] font-medium whitespace-nowrap transition-colors duration-200 ${
                        isActive ? 'text-[#F7F3E9]' : 'text-[#525E5B] hover:text-[#0F1B1B]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="sanctuary-active-pill"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-[#0F1B1B] shadow-sm"
                        />
                      )}
                      <span className="relative z-10">{service.chipLabel}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span
                  dir="ltr"
                  className="hidden sm:inline-block text-[11px] font-medium tracking-[0.16em] text-[#78746C] tabular-nums me-1"
                >
                  0{activeIdx + 1} / 0{services.length}
                </span>
                <button
                  type="button"
                  data-no-scale
                  onClick={handlePrev}
                  aria-label="Previous service"
                  className="inline-flex items-center justify-center h-9 w-9 rounded-full border border-[#0F1B1B]/[0.14] bg-[#FDFBF6] text-[#0F1B1B] hover:border-[#0F1B1B] hover:bg-[#0F1B1B] hover:text-[#F7F3E9] transition-colors shadow-xs"
                >
                  <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  data-no-scale
                  onClick={handleNext}
                  aria-label="Next service"
                  className="inline-flex items-center justify-center h-9 w-9 rounded-full border border-[#0F1B1B]/[0.14] bg-[#FDFBF6] text-[#0F1B1B] hover:border-[#0F1B1B] hover:bg-[#0F1B1B] hover:text-[#F7F3E9] transition-colors shadow-xs"
                >
                  <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Primary Swipeable Showcase Stage */}
            <div
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') isRtl ? handlePrev() : handleNext();
                if (e.key === 'ArrowLeft') isRtl ? handleNext() : handlePrev();
              }}
              aria-label="Hotel services showcase"
              className="relative w-full h-[300px] sm:h-[420px] lg:h-[450px] rounded-2xl sm:rounded-3xl overflow-hidden bg-[#0F1B1B] shadow-[0_28px_64px_-28px_rgba(15,27,27,0.38)] select-none cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-[#D2B484]"
            >
              <AnimatePresence initial={false} custom={direction} mode="popLayout">
                <motion.div
                  key={activeService.id}
                  custom={direction}
                  variants={prefersReducedMotion ? undefined : slideVariants}
                  initial={prefersReducedMotion ? { opacity: 0 } : 'enter'}
                  animate={prefersReducedMotion ? { opacity: 1 } : 'center'}
                  exit={prefersReducedMotion ? { opacity: 0 } : 'exit'}
                  transition={{
                    duration: prefersReducedMotion ? 0.2 : 0.62,
                    ease: APPLE_EASE,
                  }}
                  drag={prefersReducedMotion ? false : 'x'}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.18}
                  onDragEnd={handleDragEnd}
                  className="absolute inset-0 h-full w-full"
                >
                  <ResilientImage
                    src={activeService.image}
                    alt={activeService.title}
                    fallbackTitle={activeService.title}
                    className="h-full w-full object-cover object-center pointer-events-none"
                  />

                  {/* Deep Editorial Gradient Veil for Razor-Sharp Legibility */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070E0E]/92 via-[#070E0E]/28 to-[#070E0E]/15"
                  />

                  {/* Top Frosted Index & Category Pill */}
                  <div className="absolute top-4 inset-x-4 sm:top-5 sm:inset-x-5 flex items-center justify-between gap-2">
                    <span
                      dir="ltr"
                      className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0F1B1B]/72 backdrop-blur-md border border-white/12 text-[10.5px] font-semibold tracking-[0.14em] text-[#D2B484] tabular-nums"
                    >
                      0{activeIdx + 1} / 0{services.length}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#0F1B1B]/65 backdrop-blur-md border border-white/10 text-[10.5px] font-medium tracking-[0.14em] uppercase text-[#F7F3E9]">
                      {activeService.chipLabel}
                    </span>
                  </div>

                  {/* Bottom Editorial Title & Subtitle */}
                  <div className="absolute inset-x-5 bottom-5 sm:inset-x-7 sm:bottom-7">
                    <h3 className="font-serif text-2xl sm:text-[28px] font-normal text-[#F7F3E9] leading-tight">
                      {activeService.title}
                    </h3>
                    <p className="mt-2 text-[13px] sm:text-[14px] text-[#E6E2DA]/90 leading-relaxed max-w-xl">
                      {activeService.subtitle}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Modern 3-Card Interactive Thumbnail Dock (Zero Clipping) */}
            <div className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-4">
              {services.map((service, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={service.id}
                    type="button"
                    data-no-scale
                    onClick={() => goToIndex(idx)}
                    aria-label={service.title}
                    className={`group relative rounded-2xl overflow-hidden text-start transition-all duration-300 ${
                      isActive
                        ? 'ring-2 ring-[#0F1B1B] ring-offset-2 ring-offset-[#F7F3E9] shadow-[0_14px_30px_-14px_rgba(15,27,27,0.45)]'
                        : 'opacity-72 hover:opacity-100 border border-[#0F1B1B]/12'
                    }`}
                  >
                    <div className="relative aspect-[16/10] w-full bg-[#0F1B1B] overflow-hidden">
                      <ResilientImage
                        src={service.image}
                        alt={service.title}
                        fallbackTitle={service.title}
                        className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                      />
                      <div
                        aria-hidden="true"
                        className={`absolute inset-0 transition-opacity duration-300 ${
                          isActive
                            ? 'bg-gradient-to-t from-[#070E0E]/82 via-[#070E0E]/15 to-transparent'
                            : 'bg-[#070E0E]/38 group-hover:bg-[#070E0E]/20'
                        }`}
                      />
                      <div className="absolute inset-x-2.5 bottom-2 sm:inset-x-3 sm:bottom-2.5 flex items-center justify-between gap-1.5">
                        <span className="text-[10.5px] sm:text-[11.5px] font-semibold tracking-[0.06em] text-[#F7F3E9] truncate">
                          {service.chipLabel}
                        </span>
                        <span
                          dir="ltr"
                          className={`text-[9.5px] font-semibold tabular-nums shrink-0 ${
                            isActive ? 'text-[#D2B484]' : 'text-[#F7F3E9]/65'
                          }`}
                        >
                          0{idx + 1}
                        </span>
                      </div>
                      {isActive && !prefersReducedMotion && !autoPaused && isSectionInView && (
                        <motion.span
                          key={`progress-${activeIdx}`}
                          aria-hidden="true"
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 5.2, ease: 'linear' }}
                          style={{ transformOrigin: 'left center' }}
                          className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#D2B484]"
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
            </div>
          </ScrollReveal>
        </div>

        {/* Four Authentic Pillars — Staggered Horizontal Swipe Wave */}
        <div className="mt-12 sm:mt-20 grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-6 sm:gap-x-10 sm:gap-y-9">
          {lx.pillars.map((pillar, idx) => (
            <motion.div
              key={pillar.title}
              initial={prefersReducedMotion ? { opacity: 1, x: 0, y: 0 } : { opacity: 0, x: 34, y: 12 }}
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              viewport={SWIPE_VIEWPORT}
              transition={{
                duration: 0.68,
                delay: prefersReducedMotion ? 0 : idx * 0.08,
                ease: APPLE_EASE,
              }}
              className="pt-4 sm:pt-5 border-t border-[#0F1B1B]/[0.11]"
            >
              <p className="text-[10.5px] sm:text-[11px] font-semibold tracking-[0.14em] uppercase text-[#9A7640] tabular-nums">
                {pillar.meta}
              </p>
              <h3 className="mt-1.5 sm:mt-2 font-serif text-[17px] sm:text-[20px] text-[#0F1B1B] font-normal leading-snug">
                {pillar.title}
              </h3>
              <p className="mt-1.5 sm:mt-2 text-[13px] sm:text-[14px] text-[#5F5C56] leading-[1.6]">
                {pillar.detail}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
