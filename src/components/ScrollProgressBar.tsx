import { motion, useScroll, useSpring, useReducedMotion } from 'motion/react';
import { useLanguage } from '../i18n/LanguageContext';

export function ScrollProgressBar() {
  const { isRtl } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 inset-x-0 z-50 h-[2px] bg-white/[0.04] pointer-events-none"
    >
      <motion.div
        style={{
          scaleX: prefersReducedMotion ? scrollYProgress : smoothProgress,
        }}
        className={`h-full w-full will-change-transform shadow-[0_0_8px_rgba(210,180,132,0.55)] ${
          isRtl
            ? 'origin-right bg-gradient-to-l from-[#9E8255] via-[#D2B484] to-[#F0DEC0]'
            : 'origin-left bg-gradient-to-r from-[#9E8255] via-[#D2B484] to-[#F0DEC0]'
        }`}
      />
    </div>
  );
}
