import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { Navbar, NavSection } from './components/Navbar';
import { Hero, HeroBookingSearch } from './components/Hero';
import { SanctuarySection } from './components/SanctuarySection';
import { RoomsSection } from './components/RoomsSection';
import { ResidencesPage } from './components/ResidencesPage';
import { DiningSection } from './components/DiningSection';
import { GallerySection } from './components/GallerySection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { RoomDetailModal } from './components/RoomDetailModal';
import { BookingModal } from './components/BookingModal';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { BackToTopButton } from './components/BackToTopButton';
import { MobileBookingBar } from './components/MobileBookingBar';
import { BrandIntro } from './components/BrandIntro';
import { KingdomLuxuryAI } from './components/KingdomLuxuryAI';
import { Reservation, Room, RoomCategory } from './data/hotelData';
import { LanguageProvider } from './i18n/LanguageContext';
import { PublicSiteProvider, usePublicSite } from './context/PublicSiteContext';

const AdminApp = lazy(() => import('./admin/AdminApp'));

const STORAGE_KEY = 'kingdom_luxury_reservations_v1';
const VALID_CATEGORIES = new Set<RoomCategory>(['Deluxe', 'Suite', 'Villa']);

function loadReservations(): Reservation[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readCategoryFromUrl(search: string): 'All' | RoomCategory {
  const param = new URLSearchParams(search).get('category') as RoomCategory | null;
  if (param && VALID_CATEGORIES.has(param)) return param;
  return 'All';
}

function sectionToDomId(section: NavSection): string {
  if (section === 'services') return 'sanctuary';
  if (section === 'location') return 'location-map';
  if (section === 'contact') return 'concierge-desk';
  return section;
}

interface PublicWebsiteProps {
  pathname: string;
  search: string;
  onNavigateRoute: (to: string) => void;
  onOpenAdmin: () => void;
}

function PublicWebsite({
  pathname,
  search,
  onNavigateRoute,
  onOpenAdmin,
}: PublicWebsiteProps) {
  const { cms, previewMode } = usePublicSite();
  const isResidencesRoute = pathname === '/residences' || pathname.startsWith('/residences/');

  const [activeSection, setActiveSection] = useState<NavSection>(
    isResidencesRoute ? 'rooms' : 'home'
  );
  const [inspectedRoom, setInspectedRoom] = useState<Room | null>(null);
  const [bookingOpen, setBookingOpen] = useState<boolean>(false);
  const [bookingRoom, setBookingRoom] = useState<Room | null>(null);
  const [bookingPrefill, setBookingPrefill] = useState<(HeroBookingSearch & { children?: number }) | undefined>(undefined);
  const [bookingPromo, setBookingPromo] = useState<string | undefined>(undefined);
  const [inquirySubject, setInquirySubject] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [aiOpen, setAiOpen] = useState<boolean>(false);
  const [mobileBarVisible, setMobileBarVisible] = useState<boolean>(false);
  const [pendingSection, setPendingSection] = useState<NavSection | null>(null);
  const [reservations, setReservations] = useState<Reservation[]>(loadReservations);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reservations));
    } catch {
      // Ignore storage quota / sandbox restrictions
    }
  }, [reservations]);

  // No sessionStorage lock — intro plays cleanly after every full page refresh

  // Execute deferred scroll after navigating from /residences back to /
  useEffect(() => {
    if (isResidencesRoute || !pendingSection) return;
    const section = pendingSection;
    setPendingSection(null);
    const timer = window.setTimeout(() => {
      if (section === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const target = document.getElementById(sectionToDomId(section));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [isResidencesRoute, pendingSection]);

  // Homepage Scroll-Spy Observer
  useEffect(() => {
    if (isResidencesRoute) {
      setActiveSection('rooms');
      return;
    }

    const observedMap: { id: string; nav: NavSection }[] = [
      { id: 'home', nav: 'home' },
      { id: 'sanctuary', nav: 'services' },
      { id: 'rooms', nav: 'rooms' },
      { id: 'dining', nav: 'dining' },
      { id: 'gallery', nav: 'gallery' },
      { id: 'location-map', nav: 'location' },
      { id: 'concierge-desk', nav: 'contact' },
    ];
    const elements = observedMap
      .map((item) => ({ ...item, el: document.getElementById(item.id) }))
      .filter((item): item is { id: string; nav: NavSection; el: HTMLElement } => item.el !== null);

    if (elements.length === 0) return;

    const idToNav = new Map(elements.map((e) => [e.id, e.nav]));

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          const nav = idToNav.get(visible[0].target.id);
          if (nav) setActiveSection(nav);
        }
      },
      {
        rootMargin: '-22% 0px -48% 0px',
        threshold: [0.08, 0.25, 0.5],
      }
    );

    elements.forEach((item) => observer.observe(item.el));
    return () => observer.disconnect();
  }, [isResidencesRoute]);

  // Support deep links like /#location-map, /#gallery, /#dining, /#rooms, /#sanctuary on initial load
  useEffect(() => {
    if (isResidencesRoute) return;
    const hash = window.location.hash.replace(/^#/, '');
    if (!hash) return;
    const timer = window.setTimeout(() => {
      const target = document.getElementById(hash);
      if (target) {
        target.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
      }
    }, 120);
    return () => window.clearTimeout(timer);
  }, [isResidencesRoute]);

  const scrollToSection = useCallback(
    (section: NavSection) => {
      setActiveSection(section);
      if (isResidencesRoute) {
        if (section === 'rooms') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        setPendingSection(section);
        onNavigateRoute('/');
        return;
      }

      if (section === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const target = document.getElementById(sectionToDomId(section));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [isResidencesRoute, onNavigateRoute]
  );

  const handleOpenResidences = useCallback(
    (category: 'All' | RoomCategory = 'All') => {
      const targetUrl =
        category === 'All' ? '/residences' : `/residences?category=${encodeURIComponent(category)}`;
      setActiveSection('rooms');
      onNavigateRoute(targetUrl);
    },
    [onNavigateRoute]
  );

  const handleResidencesCategoryChange = useCallback((category: 'All' | RoomCategory) => {
    const nextUrl =
      category === 'All' ? '/residences' : `/residences?category=${encodeURIComponent(category)}`;
    window.history.replaceState({}, '', nextUrl);
  }, []);

  const handleOpenBooking = useCallback(
    (room: Room | null = null, prefill?: HeroBookingSearch & { children?: number }, promoCode?: string) => {
      setBookingRoom(room);
      setBookingPrefill(prefill);
      setBookingPromo(promoCode);
      setBookingOpen(true);
    },
    []
  );

  const handleInquire = useCallback(
    (subject: string) => {
      setInquirySubject(subject);
      scrollToSection('contact');
    },
    [scrollToSection]
  );

  const handleConfirmReservation = useCallback((reservation: Reservation) => {
    setReservations((prev) => [reservation, ...prev]);
  }, []);

  const handleCancelReservation = useCallback(async (reference: string) => {
    try {
      await fetch(`/api/public/reservations/${encodeURIComponent(reference)}/cancel`, {
        method: 'POST',
      });
    } catch {
      // Keep graceful UI removal even if offline
    }
    setReservations((prev) => prev.filter((item) => item.reference !== reference));
  }, []);

  const announcement = cms?.announcement;
  const activeCategory = readCategoryFromUrl(search);

  return (
    <div className="min-h-screen bg-[#0F1B1B] text-[#F7F3E9]">
      {!isResidencesRoute && <BrandIntro />}
      <ScrollProgressBar />

      {previewMode && (
        <div className="bg-[#D2B484] text-[#0F1B1B] px-4 py-2 text-xs font-semibold text-center sticky top-0 z-50">
          CMS DRAFT PREVIEW MODE — Showing unpublished changes. Publish from Admin Panel to make live.
        </div>
      )}

      {announcement?.enabled && announcement?.text && (
        <div className="bg-[#0A1313] border-b border-[#D2B484]/35 text-[#F7F3E9] px-4 py-2 text-xs text-center relative z-50">
          <span>{announcement.text}</span>
          {announcement.linkLabel && (
            <a
              href={announcement.linkTarget || '#rooms'}
              className="ms-2 text-[#D2B484] underline font-medium"
            >
              {announcement.linkLabel}
            </a>
          )}
        </div>
      )}

      <Navbar
        activeSection={activeSection}
        isResidencesPage={isResidencesRoute}
        onNavigate={scrollToSection}
        onExploreResidences={() => handleOpenResidences('All')}
        onBookNow={() => handleOpenBooking(null)}
        onMobileMenuChange={setMobileMenuOpen}
      />

      <main>
        {isResidencesRoute ? (
          <ResidencesPage
            initialCategory={activeCategory}
            onSelectCategory={handleResidencesCategoryChange}
            onBookRoom={(room, promoCode) => handleOpenBooking(room, undefined, promoCode)}
            onInspectRoom={(room) => setInspectedRoom(room)}
            onBackHome={(section) => scrollToSection(section ?? 'home')}
          />
        ) : (
          <>
            <Hero
              onBookStay={(prefill) => handleOpenBooking(null, prefill)}
              onViewRooms={() => scrollToSection('rooms')}
              onContactClick={() => scrollToSection('location')}
            />

            <SanctuarySection />

            <RoomsSection
              onBookRoom={(room, promoCode) => handleOpenBooking(room, undefined, promoCode)}
              onInspectRoom={(room) => setInspectedRoom(room)}
              onExploreAllResidences={handleOpenResidences}
            />

            <DiningSection onInquire={handleInquire} />

            <GallerySection />

            <ContactSection
              prefilledSubject={inquirySubject}
              reservations={reservations}
              onCancelReservation={handleCancelReservation}
            />
          </>
        )}
      </main>

      <Footer
        onNavigate={scrollToSection}
        onExploreResidences={() => handleOpenResidences('All')}
        onBookNow={() => handleOpenBooking(null)}
        onOpenAdmin={onOpenAdmin}
      />

      <RoomDetailModal
        room={inspectedRoom}
        onClose={() => setInspectedRoom(null)}
        onBookRoom={(room) => handleOpenBooking(room)}
      />

      <BookingModal
        isOpen={bookingOpen}
        initialRoom={bookingRoom}
        initialCheckIn={bookingPrefill?.checkIn}
        initialCheckOut={bookingPrefill?.checkOut}
        initialAdults={bookingPrefill?.adults}
        initialChildren={bookingPrefill?.children}
        initialPromoCode={bookingPromo}
        onClose={() => setBookingOpen(false)}
        onConfirmReservation={handleConfirmReservation}
      />

      <MobileBookingBar
        onBookNow={() => handleOpenBooking(null)}
        suppressed={bookingOpen || Boolean(inspectedRoom) || mobileMenuOpen || aiOpen}
        routeKey={pathname}
        onVisibilityChange={setMobileBarVisible}
      />
      <KingdomLuxuryAI
        onInspectRoom={(room) => setInspectedRoom(room)}
        onContinueInBookingForm={(room, prefill) => handleOpenBooking(room, prefill)}
        onBookingRequestSubmitted={handleConfirmReservation}
        onOpenChange={setAiOpen}
        mobileBarVisible={mobileBarVisible}
        suppressed={bookingOpen || Boolean(inspectedRoom) || mobileMenuOpen}
      />
      <BackToTopButton onBackToTop={() => setActiveSection(isResidencesRoute ? 'rooms' : 'home')} />
    </div>
  );
}

export default function App() {
  const [locationState, setLocationState] = useState<{ pathname: string; search: string }>(() => ({
    pathname: window.location.pathname,
    search: window.location.search,
  }));

  useEffect(() => {
    const onPop = () =>
      setLocationState({
        pathname: window.location.pathname,
        search: window.location.search,
      });
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((to: string) => {
    window.history.pushState({}, '', to);
    const url = new URL(to, window.location.origin);
    setLocationState({ pathname: url.pathname, search: url.search });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const isAdminRoute =
    locationState.pathname === '/admin' || locationState.pathname.startsWith('/admin/');

  return (
    <LanguageProvider>
      {isAdminRoute ? (
        <Suspense
          fallback={
            <div className="min-h-screen bg-[#0F1B1B] text-[#D2B484] flex items-center justify-center text-sm">
              Loading Hotel Dar Diaf Management Suite...
            </div>
          }
        >
          <AdminApp onBackToSite={() => navigate('/')} />
        </Suspense>
      ) : (
        <PublicSiteProvider>
          <PublicWebsite
            pathname={locationState.pathname}
            search={locationState.search}
            onNavigateRoute={navigate}
            onOpenAdmin={() => navigate('/admin')}
          />
        </PublicSiteProvider>
      )}
    </LanguageProvider>
  );
}
