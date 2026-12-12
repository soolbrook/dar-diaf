import { useState, useEffect, useCallback } from 'react';
import { ArrowUp } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useLanguage } from '../i18n/LanguageContext';

interface BackToTopButtonProps {
  onBackToTop?: () => void;
}

const LUXURY_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function BackToTopButton({ onBackToTop }: BackToTopButtonProps) {
  const { t } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const heroEl = document.getElementById('home');

    if (heroEl && typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(
        ([entry]) => {
          const pastHero = !entry.isIntersecting && entry.boundingClientRect.bottom <= 80;
          setVisible(pastHero);
        },
        {
          root: null,
          rootMargin: '-80px 0px 0px 0px',
          threshold: 0,
        }
      );

      observer.observe(heroEl);
      return () => observer.disconnect();
    }

    const handleScroll = () => {
      setVisible(window.scrollY > window.innerHeight * 0.85);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleClick = useCallback(() => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
    onBackToTop?.();
  }, [onBackToTop, prefersReducedMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          data-motion-scale
          onClick={handleClick}
          aria-label={t.nav.backToTop}
          title={t.nav.backToTop}
          initial={
            prefersReducedMotion
              ? { opacity: 1, y: 0, scale: 1 }
              : { opacity: 0, y: 16, scale: 0.92 }
          }
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 12, scale: 0.92 }
          }
          transition={{ duration: 0.32, ease: LUXURY_EASE }}
          whileHover={prefersReducedMotion ? undefined : { scale: 1.05, y: -2 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
          className="hidden lg:inline-flex fixed bottom-24 end-7 z-40 items-center justify-center h-10 w-10 rounded-full bg-[#0F1B1B]/86 backdrop-blur-xl border border-white/15 text-[#F7F3E9] hover:bg-[#0F1B1B] hover:border-[#D2B484]/60 hover:text-[#D2B484] shadow-[0_12px_28px_-8px_rgba(0,0,0,0.65)] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D2B484]/70 will-change-transform group"
        >
          <ArrowUp
            className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
