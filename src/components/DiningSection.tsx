import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import {
  Phone,
  Clock,
  ArrowRight,
  UtensilsCrossed,
  Play,
  Pause,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { HOTEL_INFO } from '../data/hotelData';
import { ResilientImage } from './ResilientImage';
import { ScrollReveal, SWIPE_VIEWPORT } from './ScrollReveal';
import { useLanguage } from '../i18n/LanguageContext';
import { usePublicSite } from '../context/PublicSiteContext';
import { LUXURY_COPY } from '../i18n/luxuryCopy';

const APPLE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const Maninine_REEL_VIDEO = '/assets/media/maninine-reel.mp4';

const Maninine_PLATE_IMAGES = [
  '/assets/media/maninine-plate-1.jpg',
  '/assets/media/maninine-plate-2.jpg',
  '/assets/media/maninine-plate-3.jpg',
  '/assets/media/maninine-plate-4.jpg',
] as const;

interface DiningSectionProps {
  onInquire: (subject: string) => void;
}

export function DiningSection({ onInquire }: DiningSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const { language } = useLanguage();
  const lx = LUXURY_COPY[language].dining;
  const heroCopy = LUXURY_COPY[language].hero;
  const { cms } = usePublicSite();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const platesTrackRef = useRef<HTMLDivElement | null>(null);
  const [reelPaused, setReelPaused] = useState(Boolean(prefersReducedMotion));
  const [reelMuted, setReelMuted] = useState(true);

  const { scrollYProgress: platesProgress } = useScroll({
    target: platesTrackRef,
    offset: ['start end', 'end start'],
  });
  const smoothPlatesProgress = useSpring(platesProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.35,
  });
  const platesGlideX = useTransform(smoothPlatesProgress, [0, 1], ['16px', '-16px']);

  const cmsRest = cms?.restaurant;
  const restaurantName = language === 'en' && cmsRest?.name ? cmsRest.name : lx.title;
  const restaurantDesc = language === 'en' && cmsRest?.description ? cmsRest.description : lx.description;
  const restaurantPhone = cmsRest?.phone || HOTEL_INFO.restaurantPhone;
  const restaurantHours = language === 'en' && cmsRest?.hours ? cmsRest.hours : lx.hoursValue;

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = reelMuted;
    if (!reelPaused) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [reelPaused, reelMuted]);

  const toggleReelPlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (reelPaused || v.paused) {
      v.play().catch(() => {});
      setReelPaused(false);
    } else {
      v.pause();
      setReelPaused(true);
    }
  };

  const toggleReelMute = () => {
    const nextMuted = !reelMuted;
    setReelMuted(nextMuted);
    const active = videoRef.current;
    if (active) {
      active.muted = nextMuted;
      if (active.paused && !nextMuted) {
        active.play().catch(() => {});
        setReelPaused(false);
      }
    }
  };

  return (
    <section
      id="dining"
      aria-labelledby="dining-heading"
      className="relative bg-[#0F1B1B] text-[#F7F3E9] py-14 sm:py-24 lg:py-32 scroll-mt-16 sm:scroll-mt-20 overflow-hidden"
    >
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
          <ScrollReveal direction="left" distance={44} className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#D2B484]">
              <img
                src="/assets/media/dar-diaf-crest.png"
                alt=""
                aria-hidden="true"
                className="h-4 w-4 object-contain"
              />
              <span>{lx.chapter}</span>
            </div>
            <h2
              id="dining-heading"
              className="mt-3 font-serif text-[2rem] sm:text-[2.75rem] lg:text-[3.15rem] font-normal text-[#F7F3E9] tracking-[-0.025em] leading-[1.08]"
            >
              {restaurantName}
            </h2>
            <p className="mt-3.5 text-[15px] sm:text-[16px] text-[#AEABA4] leading-relaxed">
              {lx.subtitle}
            </p>
          </ScrollReveal>

          <ScrollReveal
            direction="right"
            distance={44}
            delay={0.08}
            className="flex flex-wrap items-center gap-3 shrink-0"
          >
            <a
              href={`tel:${restaurantPhone.replace(/\s+/g, '')}`}
              className="cta-scale inline-flex items-center gap-2 px-6 py-3 bg-[#D2B484] text-[#0F1B1B] text-[13px] font-semibold rounded-full hover:bg-[#E0C79C] min-h-[46px]"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lx.reserveTable}</span>
            </a>
            <button
              type="button"
              onClick={() => onInquire(`${restaurantName} — Table Reservation`)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-white/[0.06] text-[#F7F3E9] text-[13px] font-medium rounded-full hover:bg-white/[0.12] transition-colors min-h-[46px]"
            >
              <span>{lx.inquireDining}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            </button>
          </ScrollReveal>
        </div>

        {/* Evening Magazine Spread */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          {/* Authentic 9:16 Vertical Culinary Reel — Smooth Swipe from Left */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1, x: 0, scale: 1 } : { opacity: 0, x: -50, scale: 0.97 }}
            whileInView={{ opacity: 1, x: 0, scale: 1 }}
            viewport={SWIPE_VIEWPORT}
            transition={{ duration: 0.82, ease: APPLE_EASE }}
            className="lg:col-span-4 relative mx-auto w-full max-w-[310px] sm:max-w-[360px] lg:max-w-none rounded-2xl sm:rounded-3xl overflow-hidden bg-[#0A1313] aspect-[9/16] lg:aspect-auto lg:h-[630px]"
          >
            <video
              ref={videoRef}
              src={Maninine_REEL_VIDEO}
              poster="/assets/media/maninine-space-2.jpg"
              autoPlay={!prefersReducedMotion}
              muted={reelMuted}
              loop
              playsInline
              preload="auto"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-[#0F1B1B]/88 via-transparent to-[#0F1B1B]/28"
            />

            <div className="absolute top-4 inset-x-4 z-[3] flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0A1313]/75 backdrop-blur-md text-[10.5px] font-medium tracking-[0.12em] uppercase text-[#F7F3E9]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D2B484]" />
                <span>Maninine</span>
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-no-scale
                  onClick={toggleReelMute}
                  aria-label={reelMuted ? heroCopy.unmuteFilm : heroCopy.muteFilm}
                  className="inline-flex items-center justify-center h-9 w-9 rounded-full bg-[#0A1313]/75 backdrop-blur-md text-[#F7F3E9] hover:text-[#D2B484] transition-colors"
                >
                  {reelMuted ? (
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  data-no-scale
                  onClick={toggleReelPlay}
                  aria-label={reelPaused ? heroCopy.playSlideshow : heroCopy.pauseSlideshow}
                  className="inline-flex items-center justify-center h-9 w-9 rounded-full bg-[#0A1313]/75 backdrop-blur-md text-[#F7F3E9] hover:text-[#D2B484] transition-colors"
                >
                  {reelPaused ? (
                    <Play className="h-4 w-4 ms-0.5" aria-hidden="true" />
                  ) : (
                    <Pause className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div className="absolute bottom-6 inset-x-6 z-[3] flex items-end justify-between gap-4">
              <div>
                <p className="text-[10.5px] font-semibold tracking-[0.16em] uppercase text-[#D2B484]">
                  {lx.directDesk}
                </p>
                <p dir="ltr" className="mt-1 font-serif text-2xl text-[#F7F3E9] tabular-nums">
                  {restaurantPhone}
                </p>
              </div>
              <span className="inline-flex items-center justify-center h-10 w-10 rounded-full bg-white/10 backdrop-blur-md text-[#D2B484]">
                <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </motion.div>

          {/* Right Column: Authentic Restaurant Maninine Spaces & Cuisine + Editorial Copy — Smooth Swipe from Right */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1, x: 0, scale: 1 } : { opacity: 0, x: 50, scale: 0.97 }}
            whileInView={{ opacity: 1, x: 0, scale: 1 }}
            viewport={SWIPE_VIEWPORT}
            transition={{ duration: 0.82, delay: prefersReducedMotion ? 0 : 0.08, ease: APPLE_EASE }}
            className="lg:col-span-8 flex flex-col gap-6"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              <div className="relative rounded-2xl overflow-hidden bg-[#0A1313] aspect-[4/3]">
                <ResilientImage
                  src="/assets/media/maninine-space-2.jpg"
                  alt="Cuisine traditionnelle algérienne au Restaurant Maninine — Dar Diaf Bouchaoui"
                  fallbackTitle={restaurantName}
                  loading="eager"
                  className="h-full w-full object-cover object-center"
                />
              </div>
              <div className="relative rounded-2xl overflow-hidden bg-[#0A1313] aspect-[4/3]">
                <ResilientImage
                  src="/assets/media/maninine-space-1.jpg"
                  alt="Pâtisseries et café au Restaurant Maninine — Dar Diaf Bouchaoui"
                  fallbackTitle={restaurantName}
                  loading="eager"
                  className="h-full w-full object-cover object-center"
                />
              </div>
            </div>

            <div className="flex-1 rounded-3xl bg-[#0A1313] p-7 sm:p-9 flex flex-col justify-between gap-7">
              <div>
                <p className="text-[15.5px] leading-[1.78] text-[#CECBC4]">
                  {restaurantDesc}
                </p>
                <div className="mt-5 flex items-center gap-2.5 text-[13px] text-[#A9A69F]">
                  <Clock className="h-4 w-4 text-[#D2B484] shrink-0" aria-hidden="true" />
                  <span>{restaurantHours}</span>
                </div>
              </div>

              <div className="pt-6 border-t border-white/[0.08] grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
                {lx.highlights.map((h) => (
                  <div key={h.label} className="min-w-0">
                    <p dir="ltr" className="font-serif text-lg sm:text-2xl text-[#D2B484] tabular-nums truncate">
                      {h.value}
                    </p>
                    <p className="mt-1 text-xs text-[#928F88]">{h.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Curated Real Culinary Plates — Automatic Scroll-Linked Glide + Staggered Swipe Wave */}
        <div ref={platesTrackRef} className="mt-12">
          <ScrollReveal direction="left" distance={32}>
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#D2B484] mb-5">
              {lx.signaturePlatesTitle}
            </p>
          </ScrollReveal>
          <motion.div
            style={prefersReducedMotion ? undefined : { x: platesGlideX }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 will-change-transform"
          >
            {lx.plates.map((plate, idx) => (
              <motion.figure
                key={plate.name}
                initial={
                  prefersReducedMotion
                    ? { opacity: 1, x: 0, y: 0, scale: 1 }
                    : { opacity: 0, x: 42, y: 14, scale: 0.96 }
                }
                whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                viewport={SWIPE_VIEWPORT}
                transition={{
                  duration: 0.72,
                  delay: prefersReducedMotion ? 0 : idx * 0.09,
                  ease: APPLE_EASE,
                }}
                className="group relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#0A1313]"
              >
                <ResilientImage
                  src={Maninine_PLATE_IMAGES[idx] || plate.image}
                  alt={plate.name}
                  fallbackTitle={plate.name}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0F1B1B]/90 to-transparent"
                />
                <figcaption className="absolute inset-x-4 bottom-3.5">
                  <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#D2B484]">
                    {plate.category}
                  </p>
                  <p className="mt-0.5 text-[13.5px] font-medium text-[#F7F3E9] leading-snug line-clamp-1">
                    {plate.name}
                  </p>
                </figcaption>
              </motion.figure>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
