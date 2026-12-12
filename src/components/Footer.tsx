import { ExternalLink, Phone, UtensilsCrossed, MapPin } from 'lucide-react';
import { NavSection } from './Navbar';
import { HOTEL_INFO } from '../data/hotelData';
import { useLanguage } from '../i18n/LanguageContext';
import { usePublicSite } from '../context/PublicSiteContext';
import { LUXURY_COPY } from '../i18n/luxuryCopy';
import { ScrollReveal } from './ScrollReveal';

interface FooterProps {
  onNavigate: (section: NavSection) => void;
  onExploreResidences?: () => void;
  onBookNow: () => void;
  onOpenAdmin?: () => void;
}

const FOOTER_SECTIONS: NavSection[] = [
  'home',
  'services',
  'rooms',
  'dining',
  'gallery',
  'location',
  'contact',
];

export function Footer({
  onNavigate,
  onExploreResidences,
  onBookNow,
  onOpenAdmin,
}: FooterProps) {
  const { t, language } = useLanguage();
  const lx = LUXURY_COPY[language];
  const { cms, rooms } = usePublicSite();
  const cmsContact = cms?.contact;
  const receptionPhone = cmsContact?.receptionPhone || HOTEL_INFO.receptionPhone;
  const restaurantPhone = cmsContact?.restaurantPhone || HOTEL_INFO.restaurantPhone;
  const hotelEmail = cmsContact?.email || HOTEL_INFO.email;

  const getSectionLabel = (section: NavSection) => {
    if (section === 'services') return lx.navServices;
    if (section === 'dining') return lx.navDining;
    if (section === 'location') return lx.navLocation;
    return t.nav[section];
  };

  const getSectionHref = (section: NavSection) => {
    if (section === 'services') return '/#sanctuary';
    if (section === 'location') return '/#location-map';
    if (section === 'contact') return '/#concierge-desk';
    if (section === 'home') return '/';
    return `/#${section}`;
  };

  return (
    <footer className="bg-[#070E0E] border-t border-white/[0.08] pt-14 pb-28 sm:pt-16 md:pb-14 overflow-hidden">
      <ScrollReveal direction="up" distance={28} className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/[0.08]">
          {/* Brand Column (5 cols) */}
          <div className="md:col-span-5 space-y-5">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              className="group inline-flex items-center gap-3 text-[#F7F3E9]"
            >
              <img
                src="/assets/media/dar-diaf-logo.png"
                alt="Hotel Dar Diaf Bouchaoui logo"
                className="h-16 sm:h-20 w-auto object-contain shrink-0 select-none transition-transform duration-200 group-hover:scale-[1.03] drop-shadow-[0_4px_16px_rgba(210,180,132,0.22)]"
              />
              <span
                aria-hidden="true"
                className="h-10 w-px bg-[#D2B484]/25 shrink-0"
              />
              <span className="flex flex-col leading-none">
                <span className="font-serif text-xl font-medium tracking-[0.02em] text-[#F7F3E9] group-hover:text-[#D2B484] transition-colors">
                  Hotel Dar Diaf
                </span>
                <span className="mt-1.5 text-[9px] font-medium tracking-[0.22em] uppercase text-[#D2B484]/90">
                  Bouchaoui 3 · Alger
                </span>
              </span>
            </a>

            <p className="text-sm text-[#98958E] leading-relaxed max-w-sm">
              {lx.footer.tagline}
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onBookNow}
                className="px-6 py-2.5 bg-[#D2B484] text-[#0F1B1B] text-xs font-semibold rounded-full hover:bg-[#E0C79C] transition-colors"
              >
                {t.footer.reserveStay}
              </button>
              {onExploreResidences && (
                <a
                  href="/residences"
                  onClick={(e) => {
                    e.preventDefault();
                    onExploreResidences();
                  }}
                  className="px-5 py-2.5 bg-white/[0.05] text-[#ECEAE4] text-xs font-medium rounded-full border border-white/[0.09] hover:border-[#D2B484]/45 hover:text-[#D2B484] transition-colors"
                >
                  {language === 'fr'
                    ? 'Nos 2 Chambres'
                    : language === 'ar'
                      ? 'غرفنا'
                      : 'Our 2 Rooms'}
                </a>
              )}
            </div>
          </div>

          {/* Navigation Column (3 cols) */}
          <div className="md:col-span-3 space-y-3.5">
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#D2B484]">
              {lx.footer.navigationTitle}
            </p>
            <nav aria-label="Footer navigation" className="grid grid-cols-2 md:grid-cols-1 gap-x-4 gap-y-2.5 text-sm text-[#A1A1AA]">
              {FOOTER_SECTIONS.map((section) => (
                <a
                  key={section}
                  href={getSectionHref(section)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(section);
                  }}
                  className="hover:text-[#F7F3E9] transition-colors w-fit"
                >
                  {getSectionLabel(section)}
                </a>
              ))}
            </nav>
          </div>

          {/* Direct Contact & Address Column (4 cols) */}
          <div className="md:col-span-4 space-y-4">
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#D2B484]">
              {lx.footer.directContactTitle}
            </p>
            <div className="space-y-2.5 text-sm text-[#A1A1AA] tabular-nums">
              <a
                href={`tel:${receptionPhone.replace(/\s+/g, '')}`}
                className="flex items-center gap-2.5 hover:text-[#F7F3E9] transition-colors"
              >
                <Phone className="h-3.5 w-3.5 text-[#D2B484]" aria-hidden="true" />
                <span>
                  {t.footer.receptionShort}: <span dir="ltr">{receptionPhone}</span>
                </span>
              </a>
              <a
                href={`tel:${restaurantPhone.replace(/\s+/g, '')}`}
                className="flex items-center gap-2.5 hover:text-[#F7F3E9] transition-colors"
              >
                <UtensilsCrossed className="h-3.5 w-3.5 text-[#D2B484]" aria-hidden="true" />
                <span>
                  {t.footer.restaurantShort}: <span dir="ltr">{restaurantPhone}</span>
                </span>
              </a>
              <a
                href={HOTEL_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2.5 hover:text-[#F7F3E9] transition-colors"
              >
                <MapPin className="h-3.5 w-3.5 text-[#D2B484] mt-1 shrink-0" aria-hidden="true" />
                <span>{t.brand.address}</span>
              </a>
              <a
                href={`mailto:${hotelEmail}`}
                dir="ltr"
                className="inline-block text-xs text-[#8E8C86] hover:text-[#D2B484] transition-colors"
              >
                {hotelEmail}
              </a>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-[#B8B6B0]">
              <a
                href={HOTEL_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#D2B484] transition-colors"
              >
                <span>{t.footer.instagram}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              <a
                href={HOTEL_INFO.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#D2B484] transition-colors"
              >
                <span>{t.footer.facebook}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              <a
                href={HOTEL_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#D2B484] transition-colors"
              >
                <span>{t.footer.googleMaps}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Staff Portal Row */}
        <div className="pt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#787670]">
          <p>{t.footer.rightsReserved(new Date().getFullYear())}</p>
          <a
            href="/admin"
            onClick={(e) => {
              if (onOpenAdmin) {
                e.preventDefault();
                onOpenAdmin();
              }
            }}
            className="text-[#8E8C86] hover:text-[#D2B484] transition-colors w-fit"
          >
            {lx.footer.staffPortal}
          </a>
        </div>
      </ScrollReveal>
    </footer>
  );
}
