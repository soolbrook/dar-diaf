import { useState, useEffect, useRef, FormEvent } from 'react';
import {
  ArrowRight,
  Calendar,
  Minus,
  Plus,
  MapPin,
  Phone,
  Clock,
  Pause,
  Play,
} from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { HOTEL_INFO } from '../data/hotelData';
import { useLanguage } from '../i18n/LanguageContext';
import { usePublicSite } from '../context/PublicSiteContext';
import { LUXURY_COPY } from '../i18n/luxuryCopy';

export interface HeroBookingSearch {
  checkIn: string;
  checkOut: string;
  adults: number;
}

interface HeroProps {
  onBookStay: (prefill?: HeroBookingSearch) => void;
  onViewRooms: () => void;
  onContactClick: () => void;
}

const APPLE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const HERO_SLIDES = [
  { src: '/assets/media/dardiaf-hero-1.jpg?v=hd', alt: 'Façade Hotel Dar Diaf Bouchaoui' },
  { src: '/assets/media/dardiaf-hero-2.jpg?v=hd', alt: 'Chambre lumineuse Hotel Dar Diaf' },
  { src: '/assets/media/dardiaf-hero-3.jpg?v=hd', alt: 'Piscine intérieure Dar Diaf Bouchaoui' },
  { src: '/assets/media/dardiaf-hero-4.jpg?v=hd', alt: 'Salle du Restaurant Maninine' },
  { src: '/assets/media/dardiaf-hero-5.jpg?v=hd', alt: 'Salon classique Hotel Dar Diaf' },
  { src: '/assets/media/dardiaf-hero-6.jpg?v=hd', alt: 'Chambre Double Standard Dar Diaf' },
  { src: '/assets/media/dardiaf-hero-7.jpg?v=hd', alt: 'Pâtisserie et café Restaurant Maninine' },
] as const;

const SLIDE_INTERVAL_MS = 5200;

function offsetDate(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

export function Hero({ onBookStay, onViewRooms, onContactClick }: HeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const { t, isRtl, language } = useLanguage();
  const lx = LUXURY_COPY[language];
  const { cms, settings } = usePublicSite();

  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const bgParallaxY = useTransform(scrollYProgress, [0, 1], ['0%', '10%']);

  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(Boolean(prefersReducedMotion));

  const [checkIn, setCheckIn] = useState<string>(() => offsetDate(1));
  const [checkOut, setCheckOut] = useState<string>(() => offsetDate(4));
  const [adults, setAdults] = useState<number>(2);

  useEffect(() => {
    if (isPaused || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, prefersReducedMotion]);

  const cmsHero = cms?.hero;
  const cmsContact = cms?.contact;
  const useCmsCopy = language === 'en' && cmsHero;

  const receptionPhone = cmsContact?.receptionPhone || HOTEL_INFO.receptionPhone;
  const checkInOutText =
    cmsHero?.checkInOutValue ||
    `${settings.checkInTime} / ${settings.checkOutTime}` ||
    t.hero.checkInOutValue;

  const headline1 = useCmsCopy && cmsHero.line1 ? cmsHero.line1 : t.hero.line1;
  const headline2 = useCmsCopy && cmsHero.line2 ? cmsHero.line2 : t.hero.line2;
  const headline3 = useCmsCopy && cmsHero.line3 ? cmsHero.line3 : t.hero.line3;
  const subtitle = useCmsCopy && cmsHero.subtitle ? cmsHero.subtitle : t.hero.subtitle;

  const reveal = (delay: number) =>
    prefersReducedMotion
      ? { initial: { opacity: 1, y: 0 }, animate: { opacity: 1, y: 0 } }
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.8, delay, ease: APPLE_EASE },
        };

  const handleCheckInChange = (next: string) => {
    setCheckIn(next);
    if (next >= checkOut) {
      const d = new Date(`${next}T00:00:00`);
      d.setDate(d.getDate() + 1);
      setCheckOut(d.toISOString().split('T')[0]);
    }
  };

  const handleCheckAvailability = (e: FormEvent) => {
    e.preventDefault();
    const safeOut = checkOut > checkIn ? checkOut : offsetDate(2);
    onBookStay({ checkIn, checkOut: safeOut, adults });
  };

  const togglePlay = () => {
    setIsPaused((prev) => !prev);
  };

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative bg-[#0F1B1B] text-[#F7F3E9] overflow-hidden min-h-[100svh] flex flex-col justify-between"
    >
      {/* =====================================================================
          FULL-BLEED INFINITE CROSSFADE HERO SLIDESHOW (7 DAR DIAF IMAGES)
         ===================================================================== */}
      <motion.div
        style={prefersReducedMotion ? undefined : { y: bgParallaxY }}
        className="absolute inset-0 z-0 overflow-hidden bg-[#070E0E] will-change-transform"
      >
        {HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === activeSlide;
          return (
            <img
              key={slide.src}
              src={slide.src}
              alt={slide.alt}
              aria-hidden={!isActive}
              loading={idx === 0 ? 'eager' : 'lazy'}
              decoding="async"
              fetchPriority={idx === 0 ? 'high' : 'auto'}
              className={`absolute inset-0 h-full w-full object-cover object-center will-change-[opacity,transform] transition-[opacity,transform] duration-[1400ms] ease-out ${
                isActive
                  ? 'opacity-100 scale-[1.06] z-[1]'
                  : 'opacity-0 scale-100 z-0 pointer-events-none'
              }`}
              style={{
                transitionDuration: isActive ? '1400ms, 6200ms' : '1400ms, 1400ms',
              }}
            />
          );
        })}

        {/* Subtle editorial directional gradient for razor-sharp typography */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[2] ${
            isRtl
              ? 'bg-gradient-to-l from-[#070E0E]/86 via-[#0F1B1B]/48 to-[#0F1B1B]/22'
              : 'bg-gradient-to-r from-[#070E0E]/86 via-[#0F1B1B]/48 to-[#0F1B1B]/22'
          }`}
        />

        {/* Top header contrast veil */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-40 bg-gradient-to-b from-[#0F1B1B]/80 via-[#0F1B1B]/25 to-transparent"
        />

        {/* Bottom seamless dissolve into the floating booking bar & next section */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-56 sm:h-64 bg-gradient-to-t from-[#0F1B1B] via-[#0F1B1B]/62 to-transparent"
        />
      </motion.div>

      {/* Discreet Slideshow Controls (Slide Indicators & Play/Pause) */}
      <div className="absolute top-20 sm:top-24 end-4 sm:end-8 lg:end-10 z-20 flex items-center gap-2.5">
        <div
          role="tablist"
          aria-label="Hero gallery slides"
          className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#0F1B1B]/55 backdrop-blur-md border border-white/15"
        >
          {HERO_SLIDES.map((slide, idx) => (
            <button
              key={slide.src}
              type="button"
              role="tab"
              aria-selected={idx === activeSlide}
              aria-label={slide.alt}
              data-no-scale
              onClick={() => setActiveSlide(idx)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === activeSlide
                  ? 'w-5 bg-[#D2B484]'
                  : 'w-1.5 bg-[#F7F3E9]/35 hover:bg-[#F7F3E9]/70'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          data-no-scale
          onClick={togglePlay}
          aria-label={isPaused ? lx.hero.playSlideshow : lx.hero.pauseSlideshow}
          title={isPaused ? lx.hero.playSlideshow : lx.hero.pauseSlideshow}
          className="inline-flex items-center justify-center h-9 w-9 rounded-full bg-[#0F1B1B]/55 backdrop-blur-md border border-white/15 text-[#F7F3E9]/90 hover:bg-[#0F1B1B]/85 hover:border-[#D2B484]/60 hover:text-[#D2B484] transition-colors"
        >
          {isPaused ? (
            <Play className="h-3.5 w-3.5 ms-0.5" aria-hidden="true" />
          ) : (
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* =====================================================================
          MAIN HERO EDITORIAL CONTENT OVERLAY
         ===================================================================== */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-10 pt-24 sm:pt-32 lg:pt-36 pb-7 sm:pb-10 lg:pb-12 flex-1 flex flex-col justify-end">
        <div className="max-w-3xl">
          {/* Eyebrow with Dar Diaf golden crest */}
          <motion.div
            {...reveal(0.06)}
            className="inline-flex items-center gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-1.5 rounded-full bg-[#0F1B1B]/70 backdrop-blur-md border border-[#D2B484]/35 shadow-[0_6px_24px_rgba(0,0,0,0.3)]"
          >
            <img
              src="/assets/media/dar-diaf-crest.png"
              alt="Hotel Dar Diaf crest"
              className="h-5 w-5 object-contain shrink-0"
            />
            <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.2em] sm:tracking-[0.22em] uppercase text-[#D2B484]">
              {lx.hero.eyebrow}
            </span>
          </motion.div>

          {/* Monumental Serif Headline — balanced on both mobile and desktop */}
          <motion.h1
            {...reveal(0.14)}
            className="mt-4 sm:mt-6 font-serif text-[2.2rem] sm:text-[3.4rem] lg:text-[4.5rem] xl:text-[5.2rem] leading-[1.05] sm:leading-[1.03] tracking-[-0.025em] font-normal text-[#F7F3E9] drop-shadow-[0_8px_32px_rgba(0,0,0,0.45)]"
          >
            <span className="block">{headline1}</span>
            <span className={`block text-[#D2B484] ${isRtl ? '' : 'italic'}`}>
              {headline2} {headline3}
            </span>
          </motion.h1>

          {/* Refined Editorial Subtitle */}
          <motion.p
            {...reveal(0.22)}
            className="mt-3.5 sm:mt-5 max-w-[36ch] sm:max-w-xl text-[14.5px] sm:text-[16.5px] lg:text-[17.5px] leading-[1.65] sm:leading-[1.7] text-[#EFECE6]/92 drop-shadow-[0_2px_16px_rgba(0,0,0,0.4)]"
          >
            {subtitle}
          </motion.p>

          {/* Primary & Secondary Actions */}
          <motion.div
            {...reveal(0.3)}
            className="mt-7 sm:mt-9 flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-4"
          >
            <button
              type="button"
              onClick={() => onBookStay({ checkIn, checkOut, adults })}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 bg-[#D2B484] text-[#0F1B1B] text-[13px] font-semibold tracking-[0.04em] rounded-full hover:bg-[#E0C79C] transition-colors shadow-[0_14px_40px_-10px_rgba(210,180,132,0.55)] min-h-[50px]"
            >
              <span>{t.hero.bookStay}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </button>

            <button
              type="button"
              data-no-scale
              onClick={onViewRooms}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#0F1B1B]/45 backdrop-blur-md border border-white/22 text-[13px] font-medium text-[#F7F3E9] hover:bg-[#0F1B1B]/75 hover:border-[#D2B484]/60 hover:text-[#D2B484] transition-colors min-h-[50px]"
            >
              <span>{t.hero.viewRooms}</span>
              <ArrowRight className="h-4 w-4 text-[#D2B484] rtl:rotate-180" aria-hidden="true" />
            </button>
          </motion.div>

          {/* Quiet Hospitality Essentials Strip */}
          <motion.div
            {...reveal(0.36)}
            className="mt-7 sm:mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-[12px] sm:text-[12.5px] text-[#E4E0D8]/85"
          >
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Clock className="h-3.5 w-3.5 text-[#D2B484]" aria-hidden="true" />
              {checkInOutText}
            </span>
            <button
              type="button"
              data-no-scale
              onClick={onContactClick}
              className="inline-flex items-center gap-1.5 hover:text-[#D2B484] transition-colors"
            >
              <MapPin className="h-3.5 w-3.5 text-[#D2B484]" aria-hidden="true" />
              {t.brand.shortAddress}
            </button>
            <a
              href={HOTEL_INFO.receptionPhoneHref}
              className="inline-flex items-center gap-1.5 hover:text-[#D2B484] transition-colors tabular-nums"
            >
              <Phone className="h-3.5 w-3.5 text-[#D2B484]" aria-hidden="true" />
              <span dir="ltr">{receptionPhone}</span>
            </a>
          </motion.div>
        </div>

        {/* =====================================================================
            FLOATING FROSTED STAY FINDER (RESPONSIVE: COMPACT ON MOBILE, PILL ON DESKTOP)
           ===================================================================== */}
        <motion.div
          id="hero-stay-finder"
          {...reveal(0.42)}
          className="mt-8 sm:mt-10 lg:mt-12 w-full"
        >
          {/* Desktop / Tablet Frosted Glass Pill */}
          <form
            onSubmit={handleCheckAvailability}
            aria-label={lx.hero.checkAvailability}
            className="hidden md:flex items-center rounded-full bg-[#0A1313]/82 backdrop-blur-2xl border border-[#D2B484]/25 p-2 shadow-[0_28px_72px_-18px_rgba(0,0,0,0.88)] divide-x divide-white/[0.1]"
          >
            {/* Arrival */}
            <div className="flex-1 px-5 lg:px-6 py-2">
              <label
                htmlFor="hero-checkin"
                className="block text-[10px] font-semibold tracking-[0.14em] uppercase text-[#D2B484]"
              >
                {lx.hero.checkIn}
              </label>
              <input
                id="hero-checkin"
                type="date"
                min={offsetDate(0)}
                value={checkIn}
                onChange={(e) => handleCheckInChange(e.target.value)}
                className="mt-0.5 w-full bg-transparent text-[13.5px] font-medium text-[#F7F3E9] [color-scheme:dark] focus:outline-none tabular-nums"
              />
            </div>

            {/* Departure */}
            <div className="flex-1 px-5 lg:px-6 py-2">
              <label
                htmlFor="hero-checkout"
                className="block text-[10px] font-semibold tracking-[0.14em] uppercase text-[#D2B484]"
              >
                {lx.hero.checkOut}
              </label>
              <input
                id="hero-checkout"
                type="date"
                min={checkIn}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="mt-0.5 w-full bg-transparent text-[13.5px] font-medium text-[#F7F3E9] [color-scheme:dark] focus:outline-none tabular-nums"
              />
            </div>

            {/* Tactile Guests Stepper */}
            <div className="flex-1 px-5 lg:px-6 py-2 flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#D2B484]">
                  {lx.hero.guests}
                </p>
                <p className="mt-0.5 text-[13.5px] font-medium text-[#F7F3E9] tabular-nums whitespace-nowrap">
                  {t.contact.adults(adults)}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-no-scale
                  aria-label="Decrease guests"
                  disabled={adults <= 1}
                  onClick={() => setAdults((a) => Math.max(1, a - 1))}
                  className="inline-flex items-center justify-center h-7 w-7 rounded-full bg-white/[0.09] text-[#F7F3E9] disabled:opacity-30 hover:bg-white/[0.18] transition-colors"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  data-no-scale
                  aria-label="Increase guests"
                  disabled={adults >= 6}
                  onClick={() => setAdults((a) => Math.min(6, a + 1))}
                  className="inline-flex items-center justify-center h-7 w-7 rounded-full bg-white/[0.09] text-[#F7F3E9] disabled:opacity-30 hover:bg-white/[0.18] transition-colors"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            </div>

            {/* Submit Pill */}
            <div className="ps-3 border-none">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-6 lg:px-7 py-3.5 bg-[#F7F3E9] text-[#0F1B1B] text-[13px] font-semibold rounded-full hover:bg-[#F7F3E9] transition-colors whitespace-nowrap min-h-[48px]"
              >
                <span>{lx.hero.checkAvailability}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>
          </form>

          {/* Mobile Frosted Stay Finder Card */}
          <form
            onSubmit={handleCheckAvailability}
            aria-label={lx.hero.checkAvailability}
            className="md:hidden rounded-2xl bg-[#0A1313]/86 backdrop-blur-2xl border border-[#D2B484]/25 p-3.5 sm:p-4 space-y-3 shadow-[0_24px_60px_-18px_rgba(0,0,0,0.85)]"
          >
            <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2.5 sm:gap-3">
              <div className="rounded-xl bg-[#070E0E]/85 px-3.5 py-2.5 border border-white/[0.08]">
                <label
                  htmlFor="mob-checkin"
                  className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-[#D2B484]"
                >
                  <Calendar className="h-3 w-3" aria-hidden="true" />
                  <span>{lx.hero.checkIn}</span>
                </label>
                <input
                  id="mob-checkin"
                  type="date"
                  min={offsetDate(0)}
                  value={checkIn}
                  onChange={(e) => handleCheckInChange(e.target.value)}
                  className="mt-1 w-full bg-transparent text-[13.5px] font-medium text-[#F7F3E9] [color-scheme:dark] focus:outline-none tabular-nums"
                />
              </div>

              <div className="rounded-xl bg-[#070E0E]/85 px-3.5 py-2.5 border border-white/[0.08]">
                <label
                  htmlFor="mob-checkout"
                  className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-[#D2B484]"
                >
                  <Calendar className="h-3 w-3" aria-hidden="true" />
                  <span>{lx.hero.checkOut}</span>
                </label>
                <input
                  id="mob-checkout"
                  type="date"
                  min={checkIn}
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="mt-1 w-full bg-transparent text-[13.5px] font-medium text-[#F7F3E9] [color-scheme:dark] focus:outline-none tabular-nums"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl bg-[#070E0E]/85 px-3.5 py-2.5 border border-white/[0.08]">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.12em] uppercase text-[#D2B484]">
                  {lx.hero.guests}
                </p>
                <p className="text-sm font-medium text-[#F7F3E9] tabular-nums">
                  {t.contact.adults(adults)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-no-scale
                  aria-label="Decrease guests"
                  disabled={adults <= 1}
                  onClick={() => setAdults((a) => Math.max(1, a - 1))}
                  className="inline-flex items-center justify-center h-9 w-9 rounded-full bg-white/[0.08] text-[#F7F3E9] disabled:opacity-30 hover:bg-white/[0.15] transition-colors"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  data-no-scale
                  aria-label="Increase guests"
                  disabled={adults >= 6}
                  onClick={() => setAdults((a) => Math.min(6, a + 1))}
                  className="inline-flex items-center justify-center h-9 w-9 rounded-full bg-white/[0.08] text-[#F7F3E9] disabled:opacity-30 hover:bg-white/[0.15] transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 bg-[#F7F3E9] text-[#0F1B1B] text-[13px] font-semibold rounded-full hover:bg-[#F7F3E9] transition-colors min-h-[48px]"
            >
              <span>{lx.hero.checkAvailability}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </button>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
