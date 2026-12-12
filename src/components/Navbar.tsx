import { useState, useEffect, useRef } from 'react';
import { Menu, X, Globe, Check, ChevronDown, Phone, ArrowRight } from 'lucide-react';
import { HOTEL_INFO, LOGO_IMAGE } from '../data/hotelData';
import { useLanguage } from '../i18n/LanguageContext';
import { LANGUAGES, Language } from '../i18n/translations';
import { LUXURY_COPY } from '../i18n/luxuryCopy';
import { usePublicSite } from '../context/PublicSiteContext';

export type NavSection =
  | 'home'
  | 'services'
  | 'rooms'
  | 'dining'
  | 'gallery'
  | 'location'
  | 'contact';

interface NavbarProps {
  activeSection: NavSection;
  isResidencesPage?: boolean;
  onNavigate: (section: NavSection) => void;
  onExploreResidences?: () => void;
  onBookNow: () => void;
  onMobileMenuChange?: (open: boolean) => void;
}

const NAV_SECTIONS: NavSection[] = [
  'services',
  'rooms',
  'dining',
  'gallery',
  'location',
  'contact',
];

export function BrandEmblem({ className = 'h-6 sm:h-7 w-auto' }: { className?: string }) {
  return (
    <img
      src={LOGO_IMAGE}
      alt="Hotel Dar Diaf crest"
      width={720}
      height={303}
      referrerPolicy="no-referrer"
      className={`object-contain shrink-0 select-none transition-transform duration-200 group-hover:scale-[1.03] ${className}`}
    />
  );
}

export function Navbar({
  activeSection,
  isResidencesPage = false,
  onNavigate,
  onExploreResidences,
  onBookNow,
  onMobileMenuChange,
}: NavbarProps) {
  const { language, setLanguage, t } = useLanguage();
  const lx = LUXURY_COPY[language];
  const { rooms } = usePublicSite();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);

  const currentLang = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];

  const getSectionLabel = (sectionId: NavSection) => {
    if (sectionId === 'services') return lx.navServices;
    if (sectionId === 'dining') return lx.navDining;
    if (sectionId === 'location') return lx.navLocation;
    return t.nav[sectionId];
  };

  const getSectionHref = (sectionId: NavSection) => {
    if (sectionId === 'services') return '/#sanctuary';
    if (sectionId === 'location') return '/#location-map';
    if (sectionId === 'contact') return '/#concierge-desk';
    if (sectionId === 'home') return '/';
    return `/#${sectionId}`;
  };

  useEffect(() => {
    onMobileMenuChange?.(mobileOpen);
  }, [mobileOpen, onMobileMenuChange]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!langMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLangMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [langMenuOpen]);

  const handleLinkClick = (section: NavSection) => {
    setMobileOpen(false);
    onNavigate(section);
  };

  const handleSelectLanguage = (code: Language) => {
    setLanguage(code);
    setLangMenuOpen(false);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled || mobileOpen
          ? 'bg-[#0F1B1B]/92 backdrop-blur-2xl border-b border-white/[0.08]'
          : 'bg-[#0F1B1B]/92 backdrop-blur-md border-b border-white/[0.05]'
      }`}
    >
      <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-10 h-16 lg:h-[72px] flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Crest & Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('home');
          }}
          className="group flex items-center gap-2 sm:gap-3.5 text-[#F7F3E9] transition-colors whitespace-nowrap min-w-0 shrink"
        >
          <img
            src="/assets/media/dar-diaf-crest.png"
            alt="Hotel Dar Diaf logo"
            className="h-9 sm:h-11 lg:h-[48px] w-auto object-contain shrink-0 select-none transition-transform duration-200 group-hover:scale-[1.04] drop-shadow-[0_2px_10px_rgba(210,180,132,0.22)]"
          />
          <span
            aria-hidden="true"
            className="hidden sm:block h-7 w-px bg-[#D2B484]/25 shrink-0"
          />
          <span className="flex flex-col leading-none min-w-0">
            <span className="font-serif text-[15px] sm:text-[18.5px] lg:text-[20px] font-medium tracking-[0.02em] text-[#F7F3E9] group-hover:text-[#D2B484] transition-colors truncate">
              Hotel Dar Diaf
            </span>
            <span className="mt-[3px] sm:mt-[4px] text-[7.5px] sm:text-[9px] font-medium tracking-[0.18em] sm:tracking-[0.22em] uppercase text-[#D2B484]/90 truncate">
              Bouchaoui 3 · Alger
            </span>
          </span>
        </a>

        {/* Desktop Minimalist Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 xl:gap-7"
        >
          {NAV_SECTIONS.map((sectionId) => {
            const isActive = isResidencesPage
              ? sectionId === 'rooms'
              : activeSection === sectionId;
            return (
              <a
                key={sectionId}
                href={getSectionHref(sectionId)}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(sectionId);
                }}
                className={`relative py-1.5 text-[13px] font-medium transition-colors duration-200 whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#F7F3E9]'
                    : 'text-[#C6C3BC] hover:text-[#F7F3E9]'
                }`}
              >
                {getSectionLabel(sectionId)}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] rounded-full bg-[#D2B484] transition-opacity duration-200 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Actions: Language + Pill Reserve CTA + Mobile Menu */}
        <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
          <a
            href={HOTEL_INFO.receptionPhoneHref}
            aria-label={t.hero.receptionLabel}
            className="hidden xl:inline-flex items-center gap-1.5 px-2 py-2 text-[12.5px] text-[#C6C3BC] hover:text-[#F7F3E9] transition-colors tabular-nums"
          >
            <Phone className="h-3.5 w-3.5 text-[#D2B484]/85" aria-hidden="true" />
            <span dir="ltr">{HOTEL_INFO.receptionPhone}</span>
          </a>

          {/* Language Selector */}
          <div ref={langMenuRef} className="relative">
            <button
              type="button"
              data-no-scale
              onClick={() => setLangMenuOpen((prev) => !prev)}
              aria-label={t.nav.languageLabel}
              aria-haspopup="menu"
              aria-expanded={langMenuOpen}
              className="inline-flex items-center justify-center gap-1 px-2.5 py-2 text-xs font-medium text-[#E4E1DA] hover:text-[#D2B484] rounded-full transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
            >
              <Globe className="h-3.5 w-3.5 text-[#D2B484]/90" aria-hidden="true" />
              <span className="font-semibold tracking-[0.04em]">
                {currentLang.shortLabel}
              </span>
              <ChevronDown
                className={`h-3 w-3 text-[#A1A1AA] transition-transform duration-200 ${
                  langMenuOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {langMenuOpen && (
              <div
                role="menu"
                aria-label={t.nav.languageLabel}
                className="absolute end-0 mt-2 w-40 rounded-2xl bg-[#0A1313]/98 backdrop-blur-2xl border border-white/12 shadow-2xl shadow-black/75 p-1.5 z-50"
              >
                {LANGUAGES.map((lang) => {
                  const selected = lang.code === language;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      role="menuitemradio"
                      aria-checked={selected}
                      onClick={() => handleSelectLanguage(lang.code)}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2 text-xs rounded-xl transition-colors ${
                        selected
                          ? 'bg-[#D2B484]/15 text-[#D2B484] font-semibold'
                          : 'text-[#D4D2CC] hover:bg-white/[0.06] hover:text-[#F7F3E9]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="w-5 text-[11px] font-semibold text-[#D2B484]/90 text-center">
                          {lang.shortLabel}
                        </span>
                        <span>{lang.nativeName}</span>
                      </span>
                      {selected && (
                        <Check className="h-3.5 w-3.5 text-[#D2B484] shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onBookNow}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 text-[12px] font-semibold tracking-[0.04em] text-[#0F1B1B] bg-[#D2B484] rounded-full hover:bg-[#E0C79C] transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
          >
            {t.nav.bookNow}
          </button>

          <button
            type="button"
            data-no-scale
            aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center h-10 w-10 rounded-full text-[#F7F3E9] hover:bg-white/[0.06] transition-colors"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Full-Calm Editorial Sheet */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#0F1B1B]/98 backdrop-blur-2xl border-b border-white/[0.08] px-6 pt-3 pb-7 shadow-2xl max-h-[calc(100svh-4rem)] overflow-y-auto">
          <nav aria-label="Mobile navigation" className="flex flex-col">
            {(['home', ...NAV_SECTIONS] as NavSection[]).map((sectionId) => {
              const isActive = isResidencesPage
                ? sectionId === 'rooms'
                : activeSection === sectionId;
              return (
                <div
                  key={sectionId}
                  className="flex items-center justify-between gap-3 py-3 border-b border-white/[0.06]"
                >
                  <a
                    href={getSectionHref(sectionId)}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLinkClick(sectionId);
                    }}
                    className={`font-serif text-[20px] transition-colors ${
                      isActive
                        ? 'text-[#D2B484]'
                        : 'text-[#ECEAE4] hover:text-[#D2B484]'
                    }`}
                  >
                    {getSectionLabel(sectionId)}
                  </a>
                  {sectionId === 'rooms' && onExploreResidences && (
                    <a
                      href="/residences"
                      onClick={(e) => {
                        e.preventDefault();
                        setMobileOpen(false);
                        onExploreResidences();
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/[0.06] text-[11px] font-medium text-[#D2B484] hover:bg-white/[0.12] transition-colors tabular-nums"
                    >
                      <span>{lx.rooms.allResidencesNav(rooms.length)}</span>
                      <ArrowRight className="h-3 w-3 rtl:rotate-180" aria-hidden="true" />
                    </a>
                  )}
                </div>
              );
            })}

            <div className="mt-5 grid grid-cols-3 gap-2">
              {LANGUAGES.map((lang) => {
                const selected = lang.code === language;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    data-no-scale
                    onClick={() => handleSelectLanguage(lang.code)}
                    className={`py-2.5 px-2 text-xs font-medium rounded-full border transition-colors ${
                      selected
                        ? 'bg-[#D2B484]/15 border-[#D2B484]/50 text-[#D2B484]'
                        : 'bg-white/[0.03] border-white/10 text-[#B8B6B0]'
                    }`}
                  >
                    {lang.nativeName}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onBookNow();
              }}
              className="mt-5 w-full py-3.5 px-6 text-sm font-semibold bg-[#D2B484] text-[#0F1B1B] rounded-full hover:bg-[#E0C79C] transition-colors min-h-[48px]"
            >
              {t.nav.bookYourStay}
            </button>

            <a
              href={HOTEL_INFO.receptionPhoneHref}
              className="mt-3.5 flex items-center justify-center gap-2 py-1.5 text-xs text-[#A9A7A1] hover:text-[#D2B484] tabular-nums"
            >
              <Phone className="h-3.5 w-3.5 text-[#D2B484]/80" aria-hidden="true" />
              <span dir="ltr">{HOTEL_INFO.receptionPhone}</span>
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
