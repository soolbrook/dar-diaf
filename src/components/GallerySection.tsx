import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Expand,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import {
  GalleryCategory,
  GalleryItem,
} from '../data/hotelData';
import { ResilientImage } from './ResilientImage';
import { ScrollReveal, SWIPE_VIEWPORT } from './ScrollReveal';
import { useLanguage } from '../i18n/LanguageContext';
import { usePublicSite } from '../context/PublicSiteContext';
import { LUXURY_COPY } from '../i18n/luxuryCopy';

const INITIAL_VISIBLE_COUNT = 6;
const APPLE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function GallerySection() {
  const { gallery: GALLERY_ITEMS } = usePublicSite();
  const categories = useMemo(
    () =>
      Array.from(
        new Set(GALLERY_ITEMS.map((item) => item.category))
      ) as GalleryCategory[],
    [GALLERY_ITEMS]
  );

  const [selectedCategory, setSelectedCategory] = useState<'All' | GalleryCategory>('All');
  const [showAll, setShowAll] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { t, localizeGalleryTitle } = useLanguage();
  const lx = LUXURY_COPY[useLanguage().language].gallery;

  const allInterleaved = useMemo(() => {
    const buckets = categories.map((cat) =>
      GALLERY_ITEMS.filter((item) => item.category === cat)
    );
    const result: GalleryItem[] = [];
    let index = 0;
    let remaining = true;
    while (remaining) {
      remaining = false;
      for (const bucket of buckets) {
        if (index < bucket.length) {
          result.push(bucket[index]);
          remaining = true;
        }
      }
      index += 1;
    }
    return result;
  }, [categories, GALLERY_ITEMS]);

  const filteredItems: GalleryItem[] =
    selectedCategory === 'All'
      ? allInterleaved
      : GALLERY_ITEMS.filter((item) => item.category === selectedCategory);

  const visibleItems = showAll
    ? filteredItems
    : filteredItems.slice(0, INITIAL_VISIBLE_COUNT);
  const hasMore = filteredItems.length > INITIAL_VISIBLE_COUNT;

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const showPrev = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null) return null;
      return (prev - 1 + filteredItems.length) % filteredItems.length;
    });
  }, [filteredItems.length]);

  const showNext = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null) return null;
      return (prev + 1) % filteredItems.length;
    });
  }, [filteredItems.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeLightbox();
      }
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, closeLightbox, showPrev, showNext]);

  const activePhoto =
    lightboxIndex !== null ? filteredItems[lightboxIndex] ?? null : null;

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="bg-[#F7F3E9] text-[#0F1B1B] py-14 sm:py-24 lg:py-32 scroll-mt-16 sm:scroll-mt-20 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Museum Header & Pill Category Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-7 mb-12">
          <ScrollReveal direction="left" distance={44} className="max-w-xl">
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#9A7640]">
              {lx.chapter}
            </p>
            <h2
              id="gallery-heading"
              className="mt-3 font-serif text-[2rem] sm:text-[2.75rem] lg:text-[3.15rem] font-normal text-[#0F1B1B] tracking-[-0.025em] leading-[1.08]"
            >
              {t.gallery.title}
            </h2>
            <p className="mt-3.5 text-[15px] sm:text-[16px] text-[#5B5852] leading-relaxed">
              {lx.curatedNote}
            </p>
          </ScrollReveal>

          <ScrollReveal direction="right" distance={44} delay={0.08}>
            <div
              role="tablist"
              aria-label="Filter gallery by hotel space"
              className="flex flex-wrap items-center gap-1.5"
            >
            {(['All', ...categories] as const).map((category) => {
              const active = selectedCategory === category;
              const count =
                category === 'All'
                  ? GALLERY_ITEMS.length
                  : GALLERY_ITEMS.filter((item) => item.category === category).length;
              const label =
                category === 'All'
                  ? t.gallery.all
                  : t.gallery.categories[category];

              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  data-no-scale
                  aria-selected={active}
                  onClick={() => {
                    setSelectedCategory(category);
                    setShowAll(false);
                    setLightboxIndex(null);
                  }}
                  className={`px-4 py-2 text-[12.5px] font-medium rounded-full transition-all whitespace-nowrap shrink-0 min-h-[38px] tabular-nums ${
                    active
                      ? 'bg-[#0F1B1B] text-[#F7F3E9] font-semibold'
                      : 'bg-[#0F1B1B]/[0.05] text-[#55524C] hover:bg-[#0F1B1B]/[0.1] hover:text-[#0F1B1B]'
                  }`}
                >
                  {label} <span className="opacity-60">({count})</span>
                </button>
              );
            })}
            </div>
          </ScrollReveal>
        </div>

        {/* Architectural Editorial Photo Mosaic — Directional Staggered Swipe Reveal */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5 auto-rows-[185px] sm:auto-rows-[235px]">
          {visibleItems.map((item, idx) => {
            const title = localizeGalleryTitle(item);
            const categoryLabel = t.gallery.categories[item.category];
            const isHeroTile = idx === 0 && !showAll;
            const isWideTile = idx === 5 && !showAll;
            const colMod = idx % 4;
            const swipeX = isHeroTile ? -40 : colMod === 0 ? -34 : colMod === 3 ? 34 : 0;
            const swipeY = swipeX === 0 ? 36 : 16;
            return (
              <motion.button
                key={item.id}
                type="button"
                data-no-scale
                onClick={() => setLightboxIndex(idx)}
                aria-label={title}
                initial={
                  prefersReducedMotion
                    ? { opacity: 1, x: 0, y: 0, scale: 1 }
                    : { opacity: 0, x: swipeX, y: swipeY, scale: 0.96 }
                }
                whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                viewport={SWIPE_VIEWPORT}
                transition={{
                  duration: 0.72,
                  delay: prefersReducedMotion ? 0 : colMod * 0.065,
                  ease: APPLE_EASE,
                }}
                className={`group relative w-full h-full rounded-2xl overflow-hidden bg-[#E9E4DB] text-start shadow-[0_14px_34px_-22px_rgba(15, 27, 27,0.22)] ${
                  isHeroTile
                    ? 'col-span-2 row-span-2'
                    : isWideTile
                    ? 'col-span-2 row-span-1'
                    : 'col-span-1 row-span-1'
                }`}
              >
                <ResilientImage
                  src={item.src}
                  alt={`${title} — ${t.brand.fullName}`}
                  fallbackTitle={title}
                  loading={idx < 3 ? 'eager' : 'lazy'}
                  className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] ${
                    item.objectPosition ?? 'object-center'
                  }`}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0F1B1B]/85 via-[#0F1B1B]/25 to-transparent opacity-85 sm:opacity-70 group-hover:opacity-95 transition-opacity duration-200"
                />
                <span
                  aria-hidden="true"
                  className="absolute top-3 end-3 inline-flex items-center justify-center h-8 w-8 rounded-full bg-[#0F1B1B]/65 backdrop-blur-md text-[#F7F3E9] opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                >
                  <Expand className="h-3.5 w-3.5" />
                </span>
                <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4">
                  <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#D2B484]">
                    {categoryLabel}
                  </p>
                  <p
                    className={`mt-0.5 font-medium text-[#F7F3E9] leading-snug line-clamp-1 ${
                      isHeroTile ? 'font-serif text-lg sm:text-2xl font-normal' : 'text-xs sm:text-sm'
                    }`}
                  >
                    {title}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Expand / Collapse Pill */}
        {hasMore && (
          <div className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#0F1B1B] text-[#F7F3E9] text-[13px] font-semibold hover:bg-[#26262C] transition-colors min-h-[48px]"
            >
              {showAll ? (
                <>
                  {t.gallery.showFewer}
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                </>
              ) : (
                <>
                  {t.gallery.viewAllPhotos(
                    filteredItems.length,
                    selectedCategory === 'All'
                      ? null
                      : t.gallery.categories[selectedCategory]
                  )}
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Fullscreen Photo Lightbox with Filmstrip */}
      {activePhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={localizeGalleryTitle(activePhoto)}
          onClick={closeLightbox}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1B1B]/94 backdrop-blur-xl p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl flex flex-col items-center"
          >
            <div className="w-full flex items-center justify-between gap-4 mb-4">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#D2B484]">
                  {t.gallery.categories[activePhoto.category]} ·{' '}
                  <span dir="ltr" className="tabular-nums inline-block">
                    {lightboxIndex + 1} / {filteredItems.length}
                  </span>
                </p>
                <h3 className="font-serif text-xl sm:text-2xl text-[#F7F3E9] font-normal">
                  {localizeGalleryTitle(activePhoto)}
                </h3>
              </div>

              <button
                type="button"
                onClick={closeLightbox}
                aria-label={t.gallery.closeViewer}
                className="inline-flex items-center justify-center h-10 w-10 rounded-full bg-white/10 text-[#F7F3E9] hover:bg-white/20 transition-colors shrink-0"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative w-full rounded-2xl overflow-hidden bg-[#0F1B1B]">
              <ResilientImage
                src={activePhoto.src}
                alt={localizeGalleryTitle(activePhoto)}
                fallbackTitle={localizeGalleryTitle(activePhoto)}
                loading="eager"
                className="w-full max-h-[65vh] object-contain mx-auto bg-[#0F1B1B]"
              />

              {filteredItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrev}
                    aria-label={t.gallery.prevPhoto}
                    className="absolute start-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center h-11 w-11 rounded-full bg-[#0F1B1B]/70 backdrop-blur-md text-[#F7F3E9] hover:bg-[#0F1B1B] transition-colors"
                  >
                    <ChevronLeft className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label={t.gallery.nextPhoto}
                    className="absolute end-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center h-11 w-11 rounded-full bg-[#0F1B1B]/70 backdrop-blur-md text-[#F7F3E9] hover:bg-[#0F1B1B] transition-colors"
                  >
                    <ChevronRight className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            {filteredItems.length > 1 && (
              <div className="mt-4 w-full flex items-center gap-2 overflow-x-auto pb-1">
                {filteredItems.map((thumb, tIdx) => (
                  <button
                    key={thumb.id}
                    type="button"
                    data-no-scale
                    onClick={() => setLightboxIndex(tIdx)}
                    aria-label={localizeGalleryTitle(thumb)}
                    className={`h-12 w-18 shrink-0 rounded-lg overflow-hidden border-2 transition-all ${
                      tIdx === lightboxIndex
                        ? 'border-[#D2B484] opacity-100'
                        : 'border-transparent opacity-45 hover:opacity-85'
                    }`}
                  >
                    <img src={thumb.src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
