import { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Triggers cleanly once an element has crossed 72px into the viewport
 * (never prematurely offscreen) and replays smoothly on return scrolls
 * without ever hiding tall elements that are currently in view.
 */
export const SWIPE_VIEWPORT = {
  once: false,
  amount: 'some' as const,
  margin: '-40px 0px -72px 0px',
};

export type SwipeDirection = 'up' | 'down' | 'left' | 'right' | 'none';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  direction?: SwipeDirection;
  distance?: number;
  delay?: number;
  duration?: number;
  scale?: number;
}

/**
 * Modern, restrained GPU-composited directional swipe reveal.
 * Automatically disables motion when the user prefers reduced motion.
 */
export function ScrollReveal({
  children,
  className,
  direction = 'up',
  distance,
  delay = 0,
  duration = 0.72,
  scale = 0.985,
}: ScrollRevealProps) {
  const prefersReducedMotion = useReducedMotion();

  const resolvedDistance =
    distance ?? (direction === 'left' || direction === 'right' ? 46 : 34);

  const initialOffset = {
    x:
      direction === 'left'
        ? -resolvedDistance
        : direction === 'right'
        ? resolvedDistance
        : 0,
    y:
      direction === 'up'
        ? resolvedDistance
        : direction === 'down'
        ? -resolvedDistance
        : 0,
  };

  return (
    <motion.div
      initial={
        prefersReducedMotion
          ? { opacity: 1, x: 0, y: 0, scale: 1 }
          : { opacity: 0, x: initialOffset.x, y: initialOffset.y, scale }
      }
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={SWIPE_VIEWPORT}
      transition={{
        duration: prefersReducedMotion ? 0 : duration,
        delay: prefersReducedMotion ? 0 : delay,
        ease: LUXURY_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface SwipeLineProps {
  className?: string;
  delay?: number;
}

/**
 * Architectural hairline that smoothly draws itself left-to-right on scroll.
 */
export function SwipeLine({ className, delay = 0 }: SwipeLineProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={SWIPE_VIEWPORT}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.85,
        delay: prefersReducedMotion ? 0 : delay,
        ease: LUXURY_EASE,
      }}
      style={{ transformOrigin: 'left center' }}
      className={className}
    />
  );
}
