import { useEffect, useState, useCallback, useRef } from 'react';
import { useLanguage } from '../i18n/LanguageContext';

export const INTRO_STORAGE_KEY = 'dar_diaf_intro_seen_session_v3';

const FULL_LOGO_SRC = '/assets/media/dar-diaf-logo.png';
const LOGO_PHASES = [
  {
    id: 'portal',
    src: '/assets/media/dar-diaf-phase-1-portal.png',
    animClass: 'dd-layer-portal',
    alt: 'Dar Diaf Moorish Portal',
  },
  {
    id: 'inner-mosaic',
    src: '/assets/media/dar-diaf-phase-2-inner-mosaic.png',
    animClass: 'dd-layer-inner-mosaic',
    alt: '',
  },
  {
    id: 'outer-mosaic',
    src: '/assets/media/dar-diaf-phase-3-outer-mosaic.png',
    animClass: 'dd-layer-outer-mosaic',
    alt: '',
  },
  {
    id: 'arabic',
    src: '/assets/media/dar-diaf-phase-4-arabic.png',
    animClass: 'dd-layer-arabic',
    alt: '',
  },
  {
    id: 'latin',
    src: '/assets/media/dar-diaf-phase-5-latin.png',
    animClass: 'dd-layer-latin',
    alt: '',
  },
  {
    id: 'location',
    src: '/assets/media/dar-diaf-phase-6-location.png',
    animClass: 'dd-layer-location',
    alt: '',
  },
] as const;

// In-memory flag resets on every page refresh so the entrance plays after each reload,
// while preventing replays during in-app client-side route transitions.
let memoryPageLoadSeen = false;

function hasSeenIntroThisPageLoad(): boolean {
  return memoryPageLoadSeen;
}

function markIntroSeenThisPageLoad(): void {
  memoryPageLoadSeen = true;
}

function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const SKIP_LABELS: Record<'en' | 'fr' | 'ar', string> = {
  en: 'Skip Intro',
  fr: "Passer l'intro",
  ar: 'تخطي المقدمة',
};

type IntroPhase = 'playing' | 'exiting' | 'done';

function hasDeepLinkHash(): boolean {
  if (typeof window === 'undefined') return false;
  const h = window.location.hash.replace(/^#/, '').trim();
  return Boolean(h && h !== 'home');
}

export function BrandIntro() {
  const { language } = useLanguage();
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(
    getPrefersReducedMotion
  );
  const [phase, setPhase] = useState<IntroPhase>(() =>
    hasSeenIntroThisPageLoad() || hasDeepLinkHash() ? 'done' : 'playing'
  );
  const [assetsReady, setAssetsReady] = useState<boolean>(() => prefersReducedMotion);
  const [logoFailed, setLogoFailed] = useState(false);
  const exitingRef = useRef(false);

  // Preload & decode all 6 lightweight phasing PNG layers before starting the timeline
  // so every phase glides seamlessly from blank at 60/120fps with zero pop-in.
  useEffect(() => {
    if (phase !== 'playing' || assetsReady) return;
    let cancelled = false;

    const preloadOne = (src: string) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.src = src;
        if (img.decode) {
          img.decode().then(() => resolve()).catch(() => resolve());
        } else {
          img.onload = () => resolve();
          img.onerror = () => resolve();
        }
      });

    const failsafe = window.setTimeout(() => {
      if (!cancelled) setAssetsReady(true);
    }, 320);

    Promise.all([preloadOne(FULL_LOGO_SRC), ...LOGO_PHASES.map((l) => preloadOne(l.src))]).then(
      () => {
        window.clearTimeout(failsafe);
        if (!cancelled) {
          // Wait one animation frame so paint begins cleanly on a fresh vsync tick
          window.requestAnimationFrame(() => {
            if (!cancelled) setAssetsReady(true);
          });
        }
      }
    );

    return () => {
      cancelled = true;
      window.clearTimeout(failsafe);
    };
  }, [phase, assetsReady]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const beginExit = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    markIntroSeenThisPageLoad();
    setPhase((prev) => (prev === 'playing' ? 'exiting' : prev));
  }, []);

  // Lock page scroll strictly while the entrance overlay is active
  useEffect(() => {
    if (phase !== 'playing') return;

    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyTouchAction = body.style.touchAction;

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    body.style.touchAction = 'none';

    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.touchAction = prevBodyTouchAction;
    };
  }, [phase]);

  // Choreographed ~3.65s 6-phase logo assembly + smooth 1.05s twin-door parting exit
  useEffect(() => {
    if (phase === 'done') return;

    const holdUntilExitMs = prefersReducedMotion ? 950 : 3650;
    const exitDurationMs = prefersReducedMotion ? 320 : 1080;

    if (phase === 'playing') {
      if (!assetsReady) return;

      const exitTimer = window.setTimeout(beginExit, holdUntilExitMs);
      const failsafeTimer = window.setTimeout(() => {
        markIntroSeenThisPageLoad();
        setPhase('done');
      }, holdUntilExitMs + exitDurationMs + 1200);

      return () => {
        window.clearTimeout(exitTimer);
        window.clearTimeout(failsafeTimer);
      };
    }

    if (phase === 'exiting') {
      const doneTimer = window.setTimeout(() => {
        markIntroSeenThisPageLoad();
        setPhase('done');
      }, exitDurationMs);

      return () => window.clearTimeout(doneTimer);
    }
  }, [phase, assetsReady, prefersReducedMotion, beginExit]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        beginExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, beginExit]);

  if (phase === 'done') {
    return null;
  }

  const isExiting = phase === 'exiting';
  const skipLabel = SKIP_LABELS[language] ?? SKIP_LABELS.en;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Dar Diaf Bouchaoui"
      data-testid="luxury-brand-intro"
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden select-none ${
        isExiting ? 'pointer-events-none' : 'pointer-events-auto touch-none'
      }`}
    >
      {/* Left Obsidian-Emerald Palace Door Curtain */}
      <div
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-1/2 bg-[#0F1B1B] dd-door-left ${
          isExiting ? 'dd-door-left-open' : ''
        }`}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_right,rgba(25,45,45,0.58)_0%,rgba(15,27,27,0.94)_58%,rgba(7,14,14,1)_100%)]" />
        <div className="absolute inset-y-6 left-6 right-0 border-y border-l border-[#D2B484]/12 pointer-events-none" />
      </div>

      {/* Right Obsidian-Emerald Palace Door Curtain */}
      <div
        aria-hidden="true"
        className={`absolute inset-y-0 right-0 w-1/2 bg-[#0F1B1B] dd-door-right ${
          isExiting ? 'dd-door-right-open' : ''
        }`}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_left,rgba(25,45,45,0.58)_0%,rgba(15,27,27,0.94)_58%,rgba(7,14,14,1)_100%)]" />
        <div className="absolute inset-y-6 right-6 left-0 border-y border-r border-[#D2B484]/12 pointer-events-none" />
      </div>

      {/* Soft Champagne-Gold Ambient Halo */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute h-[min(92vw,580px)] w-[min(92vw,580px)] rounded-full will-change-transform bg-[radial-gradient(circle,rgba(210,180,132,0.18)_0%,rgba(210,180,132,0.06)_40%,rgba(15,27,27,0)_72%)] transition-opacity duration-500 ${
          isExiting
            ? 'opacity-0'
            : prefersReducedMotion
              ? 'opacity-75'
              : assetsReady
                ? 'dd-intro-halo'
                : 'opacity-0'
        }`}
      />

      {/* Subtle Framing Halo Ring */}
      {!prefersReducedMotion && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute h-[min(76vw,430px)] w-[min(76vw,430px)] rounded-full border border-[#D2B484]/18 transition-opacity duration-500 ${
            isExiting ? 'opacity-0' : assetsReady ? 'dd-intro-ring' : 'opacity-0'
          }`}
        />
      )}

      {/* Centered Multi-Phase Logo Assembly Stage */}
      <div
        dir="ltr"
        className={`relative z-10 flex flex-col items-center justify-center text-center px-6 w-full max-w-2xl dd-intro-stage ${
          isExiting ? 'dd-intro-stage-exit' : ''
        }`}
      >
        {/* 6-Layer Pixel-Aligned Dar Diaf Logo — Assembles Smoothly from Blank to Final */}
        <div
          className="relative w-[min(60vw,230px)] sm:w-[255px] md:w-[280px] aspect-[537/798] flex items-center justify-center"
          style={{ filter: 'drop-shadow(0 8px 28px rgba(210,180,132,0.22))' }}
        >
          {!logoFailed ? (
            prefersReducedMotion ? (
              <img
                src={FULL_LOGO_SRC}
                alt="Dar Diaf Bouchaoui Logo"
                width={537}
                height={798}
                draggable={false}
                onError={() => setLogoFailed(true)}
                className="h-full w-full object-contain block"
              />
            ) : assetsReady ? (
              <>
                {LOGO_PHASES.map((layer) => (
                  <img
                    key={layer.id}
                    src={layer.src}
                    alt={layer.alt}
                    aria-hidden={layer.alt === '' ? true : undefined}
                    width={537}
                    height={798}
                    decoding="sync"
                    draggable={false}
                    onError={() => setLogoFailed(true)}
                    className={`absolute inset-0 h-full w-full object-contain block will-change-transform ${layer.animClass}`}
                  />
                ))}

                {/* Phase 7: Silky diagonal champagne-gold sheen across the united complete logo */}
                <div
                  aria-hidden="true"
                  style={{
                    WebkitMaskImage: `url(${FULL_LOGO_SRC})`,
                    maskImage: `url(${FULL_LOGO_SRC})`,
                    WebkitMaskSize: 'contain',
                    maskSize: 'contain',
                    WebkitMaskRepeat: 'no-repeat',
                    maskRepeat: 'no-repeat',
                    WebkitMaskPosition: 'center',
                    maskPosition: 'center',
                  }}
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                >
                  <div className="h-full w-full dd-intro-shimmer-sweep will-change-transform bg-[linear-gradient(112deg,transparent_26%,rgba(210,180,132,0.22)_42%,rgba(255,248,228,0.88)_50%,rgba(210,180,132,0.22)_58%,transparent_74%)]" />
                </div>
              </>
            ) : null
          ) : (
            <span className="font-serif text-5xl sm:text-6xl text-[#D2B484] tracking-wider">
              DD
            </span>
          )}
        </div>

        {/* Whisper-Thin Champagne Hairline Divider */}
        <div
          aria-hidden="true"
          className={`mt-5 sm:mt-6 h-px w-16 sm:w-20 origin-center bg-gradient-to-r from-transparent via-[#D2B484]/85 to-transparent ${
            prefersReducedMotion
              ? 'opacity-80'
              : assetsReady
                ? 'dd-intro-rule'
                : 'opacity-0'
          }`}
        />

        {/* Quiet Editorial Location Signature */}
        <p
          data-preserve-tracking
          className={`mt-3 font-sans text-[10px] sm:text-[11px] font-medium tracking-[0.3em] uppercase text-[#D2B484]/85 ${
            prefersReducedMotion
              ? 'opacity-80'
              : assetsReady
                ? 'dd-intro-subtitle'
                : 'opacity-0'
          }`}
        >
          FORÊT DE BOUCHAOUI · ALGER
        </p>
      </div>

      {/* Discreet Skip Intro Action */}
      {!isExiting && (
        <button
          type="button"
          data-no-scale
          onClick={beginExit}
          aria-label={skipLabel}
          className={`absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] sm:bottom-9 end-6 sm:end-10 z-20 px-3.5 py-2 text-[10px] sm:text-[11px] font-medium tracking-[0.2em] uppercase text-[#D2B484]/80 hover:text-[#F7F3E9] border border-[#D2B484]/25 hover:border-[#D2B484]/55 bg-[#0A1313]/80 backdrop-blur-xs rounded-[3px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#D2B484] ${
            prefersReducedMotion ? 'opacity-100' : 'dd-intro-skip'
          }`}
        >
          {skipLabel}
        </button>
      )}
    </div>
  );
}
