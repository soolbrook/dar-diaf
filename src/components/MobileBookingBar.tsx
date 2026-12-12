import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { usePublicSite } from '../context/PublicSiteContext';
import { LUXURY_COPY } from '../i18n/luxuryCopy';

interface MobileBookingBarProps {
  onBookNow: () => void;
  /** Explicitly hide when a booking/detail modal or mobile drawer is open */
  suppressed?: boolean;
  /** Current page route so IntersectionObservers re-bind cleanly on navigation */
  routeKey?: string;
  /** Notify parent so floating AI trigger stays cleanly positioned above the bar when visible */
  onVisibilityChange?: (visible: boolean) => void;
}

export function MobileBookingBar({
  onBookNow,
  suppressed = false,
  routeKey = '/',
  onVisibilityChange,
}: MobileBookingBarProps) {
  const { language } = useLanguage();
  const lx = LUXURY_COPY[language].mobileBar;
  const { rooms, livePricingVerified, formatMoney } = usePublicSite();

  const [pastTopFold, setPastTopFold] = useState(false);
  const [obscuredZoneActive, setObscuredZoneActive] = useState(false);

  const validRates = rooms
    .map((r) => r.pricePerNight)
    .filter((price) => typeof price === 'number' && price > 0);
  const lowestRate = validRates.length > 0 ? Math.min(...validRates) : null;
  const showVerifiedPrice = livePricingVerified && lowestRate !== null;

  useEffect(() => {
    const isResidencesRoute = routeKey.startsWith('/residences');
    const threshold = isResidencesRoute ? 240 : Math.max(460, window.innerHeight * 0.72);

    const onScroll = () => {
      setPastTopFold(window.scrollY > threshold);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    // Hide gracefully when a main booking widget, interactive map, inquiry form, or footer is on screen
    const selectors = isResidencesRoute
      ? ['#residences-hero', 'footer']
      : ['#hero-stay-finder', '#location-map', '#concierge-desk', 'footer'];

    const targets = selectors
      .map((sel) => document.querySelector(sel))
      .filter((el): el is Element => el !== null);

    if (targets.length === 0 || typeof IntersectionObserver === 'undefined') {
      return () => window.removeEventListener('scroll', onScroll);
    }

    const activeSet = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            activeSet.add(entry.target);
          } else {
            activeSet.delete(entry.target);
          }
        }
        setObscuredZoneActive(activeSet.size > 0);
      },
      {
        rootMargin: '0px 0px -12% 0px',
        threshold: 0.05,
      }
    );

    targets.forEach((el) => observer.observe(el));

    return () => {
      window.removeEventListener('scroll', onScroll);
      observer.disconnect();
    };
  }, [routeKey]);

  const isVisible = pastTopFold && !obscuredZoneActive && !suppressed;

  useEffect(() => {
    onVisibilityChange?.(isVisible);
  }, [isVisible, onVisibilityChange]);

  return (
    <div
      aria-hidden={!isVisible}
      className={`md:hidden fixed inset-x-3.5 z-30 bottom-[max(0.65rem,env(safe-area-inset-bottom))] transition-all duration-300 ease-out will-change-transform ${
        isVisible
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : 'translate-y-16 opacity-0 pointer-events-none'
      }`}
    >
      <div className="mx-auto max-w-md flex items-center justify-between gap-3 rounded-full bg-[#0F1B1B]/92 backdrop-blur-2xl border border-white/[0.12] shadow-[0_14px_38px_-10px_rgba(0,0,0,0.85)] ps-4 pe-1.5 py-1.5">
        <div className="min-w-0 flex items-baseline gap-1.5 truncate">
          {showVerifiedPrice ? (
            <>
              <span className="text-[10.5px] font-medium uppercase tracking-[0.1em] text-[#9E9B94] shrink-0">
                {lx.fromRate}
              </span>
              <span
                dir="ltr"
                className="font-serif text-[15.5px] font-medium text-[#F7F3E9] leading-none tabular-nums whitespace-nowrap"
              >
                {formatMoney(lowestRate)}
              </span>
              <span className="text-[10.5px] text-[#8E8C86] truncate">
                {lx.perNightShort}
              </span>
            </>
          ) : (
            <span className="text-[12px] font-medium text-[#E4E1DA] truncate">
              {lx.directBooking}
            </span>
          )}
        </div>

        <button
          type="button"
          tabIndex={isVisible ? 0 : -1}
          onClick={onBookNow}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#D2B484] text-[#0F1B1B] text-[12.5px] font-semibold rounded-full hover:bg-[#E0C79C] transition-colors shrink-0 min-h-[38px]"
        >
          <span>{lx.reserveNow}</span>
          <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
