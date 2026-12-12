import { useState, useEffect, useRef, FormEvent } from 'react';
import {
  X,
  Send,
  RotateCcw,
  ArrowRight,
  Users,
  BedDouble,
  Maximize2,
  MapPin,
  Navigation,
  Phone,
  Clock,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Search,
  Minus,
  Plus,
  Loader2,
  ExternalLink,
  Calendar,
} from 'lucide-react';
import { HOTEL_INFO, Reservation, Room } from '../data/hotelData';
import { useLanguage } from '../i18n/LanguageContext';
import { LANGUAGES, Language, ROOM_TRANSLATIONS } from '../i18n/translations';
import { AI_COPY } from '../i18n/aiCopy';
import { usePublicSite } from '../context/PublicSiteContext';
import { ResilientImage } from './ResilientImage';
import { HeroBookingSearch } from './Hero';

export interface AiAccommodationCard {
  id: string;
  name: string;
  category: string;
  categoryLabel: string;
  viewType: string;
  shortDescription: string;
  maxGuests: number;
  beds: string;
  sizeSqm: number;
  amenities: string[];
  image: string;
  pricePerNight: number;
  currency: string;
  checkIn?: string;
  checkOut?: string;
  nights?: number;
  totalAmount?: number;
  availableCount?: number;
}

interface AiBookingSummary {
  roomId: string;
  roomName: string;
  categoryLabel: string;
  image: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  adults: number;
  children: number;
  roomSubtotal: number;
  addonsSubtotal: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  currency: string;
  availableCount: number;
  guestName?: string;
  guestEmail?: string;
  guestPhone?: string;
  specialRequests?: string;
}

interface AiBookingConfirmation {
  reference: string;
  status: string;
  requiresAdminApproval: boolean;
  roomId: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  adults: number;
  children: number;
  totalAmount: number;
  currency: string;
  guestName: string;
}

interface AiBookingStatus {
  reference: string;
  status: string;
  normalizedStatus: 'pending' | 'confirmed' | 'rejected' | 'cancelled' | 'checked_in' | 'checked_out' | 'other';
  roomName: string;
  categoryLabel: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  adults: number;
  children: number;
  totalAmount: number;
  currency: string;
  guestFirstName: string;
}

interface AiLocationCard {
  hotelName: string;
  address: string;
  lat: number;
  lng: number;
  directionsUrl: string;
  googleMapsUrl: string;
  receptionPhone: string;
  restaurantPhone: string;
}

interface AiHandoverCard {
  submitted: boolean;
  inquiryId?: number;
  receptionPhone: string;
  restaurantPhone: string;
  email: string;
}

interface AiArtifacts {
  accommodations?: AiAccommodationCard[];
  bookingSummary?: AiBookingSummary;
  bookingConfirmation?: AiBookingConfirmation;
  bookingStatus?: AiBookingStatus;
  locationCard?: AiLocationCard;
  handoverCard?: AiHandoverCard;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  artifacts?: AiArtifacts;
  fallbackNotice?: boolean;
  isError?: boolean;
  retryPrompt?: string;
}

interface DraftBookingState {
  card: AiAccommodationCard;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  specialRequests: string;
  step: 'details' | 'confirm';
  consentChecked: boolean;
  quote: {
    nights: number;
    roomSubtotal: number;
    taxAmount: number;
    totalAmount: number;
    availableCount: number;
    validationError?: string;
  } | null;
  loadingQuote: boolean;
  submitting: boolean;
  error: string;
}

interface KingdomLuxuryAIProps {
  onInspectRoom: (room: Room) => void;
  onContinueInBookingForm: (
    room: Room | null,
    prefill?: HeroBookingSearch & { children?: number }
  ) => void;
  onBookingRequestSubmitted: (reservation: Reservation) => void;
  onOpenChange?: (open: boolean) => void;
  mobileBarVisible?: boolean;
  suppressed?: boolean;
}

const SESSION_KEY = 'kingdom_luxury_ai_session_v1';

function offsetIsoDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function loadSessionMessages(): ChatMessage[] {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(-24) : [];
  } catch {
    return [];
  }
}

export function KingdomLuxuryAI({
  onInspectRoom,
  onContinueInBookingForm,
  onBookingRequestSubmitted,
  onOpenChange,
  mobileBarVisible = false,
  suppressed = false,
}: KingdomLuxuryAIProps) {
  const { language, setLanguage, isRtl } = useLanguage();
  const copy = AI_COPY[language];
  const { rooms: liveRooms, formatMoney } = usePublicSite();

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(loadSessionMessages);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  // Interactive inline tools (zero-hallucination structured paths)
  const [draftBooking, setDraftBooking] = useState<DraftBookingState | null>(null);
  const [statusWidgetOpen, setStatusWidgetOpen] = useState(false);
  const [statusRef, setStatusRef] = useState('');
  const [statusContact, setStatusContact] = useState('');
  const [statusChecking, setStatusChecking] = useState(false);
  const [statusError, setStatusError] = useState('');

  // Handover inline consent form
  const [handoverOpenId, setHandoverOpenId] = useState<string | null>(null);
  const [handoverName, setHandoverName] = useState('');
  const [handoverEmail, setHandoverEmail] = useState('');
  const [handoverPhone, setHandoverPhone] = useState('');
  const [handoverSummary, setHandoverSummary] = useState('');
  const [handoverConsent, setHandoverConsent] = useState(false);
  const [handoverSending, setHandoverSending] = useState(false);
  const [handoverError, setHandoverError] = useState('');
  const [handoverSuccessByMsg, setHandoverSuccessByMsg] = useState<Record<string, number>>({});

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    onOpenChange?.(open);
  }, [open, onOpenChange]);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(messages.slice(-24)));
    } catch {
      // Ignore restricted sessionStorage
    }
  }, [messages]);

  useEffect(() => {
    if (!open) return;
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [open, messages, sending, draftBooking, statusWidgetOpen]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // Fetch live server quote whenever inline booking draft dates or room change
  useEffect(() => {
    if (!draftBooking) return;
    const { card, checkIn, checkOut } = draftBooking;
    if (!checkIn || !checkOut || checkOut <= checkIn) {
      setDraftBooking((prev) =>
        prev ? { ...prev, quote: null, loadingQuote: false } : null
      );
      return;
    }

    let cancelled = false;
    setDraftBooking((prev) => (prev ? { ...prev, loadingQuote: true, error: '' } : null));

    fetch('/api/public/quote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roomId: card.id, checkIn, checkOut }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled) return;
        setDraftBooking((prev) =>
          prev
            ? {
                ...prev,
                loadingQuote: false,
                quote: data
                  ? {
                      nights: Number(data.nights || 1),
                      roomSubtotal: Number(data.roomSubtotal || 0),
                      taxAmount: Number(data.taxAmount || 0),
                      totalAmount: Number(data.totalAmount || 0),
                      availableCount: Number(data.availableCount ?? 0),
                      validationError: data.validationError,
                    }
                  : null,
              }
            : null
        );
      })
      .catch(() => {
        if (!cancelled) {
          setDraftBooking((prev) => (prev ? { ...prev, loadingQuote: false } : null));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [draftBooking?.card.id, draftBooking?.checkIn, draftBooking?.checkOut]);

  const sendMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: clean,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setSending(true);
    setStatusWidgetOpen(false);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language,
          messages: nextHistory
            .filter((m) => !m.isError)
            .slice(-14)
            .map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || copy.networkError);
      }

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: String(data.reply || ''),
        artifacts: data.artifacts,
        fallbackNotice: Boolean(data.fallbackNotice),
      };

      setMessages((prev) => [...prev, assistantMsg]);

      // Sync submitted booking into parent session list if DeepSeek submitted one directly via tool
      if (data.artifacts?.bookingConfirmation) {
        const bc = data.artifacts.bookingConfirmation as AiBookingConfirmation;
        onBookingRequestSubmitted({
          reference: bc.reference,
          roomId: bc.roomId,
          roomName: bc.roomName,
          checkIn: bc.checkIn,
          checkOut: bc.checkOut,
          nights: bc.nights,
          adults: bc.adults,
          children: bc.children,
          addons: [],
          guestName: bc.guestName,
          guestEmail: '',
          guestPhone: '',
          specialRequests: '',
          totalAmount: bc.totalAmount,
          createdAt: new Date().toISOString(),
        });
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: err?.message || copy.networkError,
          isError: true,
          retryPrompt: clean,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleResetConversation = () => {
    setMessages([]);
    setDraftBooking(null);
    setStatusWidgetOpen(false);
    setHandoverOpenId(null);
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore
    }
  };

  const handleOpenRoomDetails = (card: AiAccommodationCard) => {
    const matched = liveRooms.find((r) => r.id === card.id);
    if (matched) {
      onInspectRoom(matched);
    }
  };

  const handleStartRequestForCard = (card: AiAccommodationCard) => {
    setDraftBooking({
      card,
      checkIn: card.checkIn || offsetIsoDate(1),
      checkOut: card.checkOut || offsetIsoDate(4),
      adults: Math.min(2, card.maxGuests),
      children: 0,
      guestName: '',
      guestEmail: '',
      guestPhone: '',
      specialRequests: '',
      step: 'details',
      consentChecked: false,
      quote: null,
      loadingQuote: true,
      submitting: false,
      error: '',
    });
  };

  const handleLoadBookingSummary = (summary: AiBookingSummary) => {
    const matched = liveRooms.find((r) => r.id === summary.roomId);
    const card: AiAccommodationCard = {
      id: summary.roomId,
      name: summary.roomName,
      category: matched?.category || 'suite',
      categoryLabel: summary.categoryLabel,
      viewType: matched?.viewType || 'City View',
      shortDescription: matched?.shortDescription || '',
      maxGuests: matched?.maxGuests || Math.max(2, summary.adults + summary.children),
      beds: matched?.beds || '',
      sizeSqm: matched?.sizeSqm || 0,
      amenities: matched?.amenities || [],
      image: summary.image || matched?.image || '',
      pricePerNight: matched?.pricePerNight || Math.round(summary.roomSubtotal / Math.max(1, summary.nights)),
      currency: summary.currency || 'DZD',
      checkIn: summary.checkIn,
      checkOut: summary.checkOut,
      nights: summary.nights,
      totalAmount: summary.totalAmount,
      availableCount: summary.availableCount,
    };
    const hasGuestContact = Boolean(
      summary.guestName?.trim() &&
        summary.guestEmail?.trim() &&
        summary.guestPhone?.replace(/\D+/g, '').length &&
        summary.guestPhone.replace(/\D+/g, '').length >= 7
    );
    setDraftBooking({
      card,
      checkIn: summary.checkIn,
      checkOut: summary.checkOut,
      adults: summary.adults,
      children: summary.children,
      guestName: summary.guestName || '',
      guestEmail: summary.guestEmail || '',
      guestPhone: summary.guestPhone || '',
      specialRequests: summary.specialRequests || '',
      step: hasGuestContact ? 'confirm' : 'details',
      consentChecked: false,
      quote: {
        nights: summary.nights,
        roomSubtotal: summary.roomSubtotal,
        taxAmount: summary.taxAmount,
        totalAmount: summary.totalAmount,
        availableCount: summary.availableCount,
      },
      loadingQuote: false,
      submitting: false,
      error: '',
    });
  };

  const handleContinueInMainBooking = (
    card: AiAccommodationCard,
    dates?: { checkIn: string; checkOut: string; adults: number; children: number }
  ) => {
    const matched = liveRooms.find((r) => r.id === card.id) ?? null;
    setDraftBooking(null);
    setOpen(false);
    onContinueInBookingForm(matched, {
      checkIn: dates?.checkIn || card.checkIn || offsetIsoDate(1),
      checkOut: dates?.checkOut || card.checkOut || offsetIsoDate(4),
      adults: dates?.adults ?? Math.min(2, card.maxGuests),
      children: dates?.children ?? 0,
    });
  };

  const handleReviewDraftSummary = () => {
    if (!draftBooking) return;
    const { guestName, guestEmail, guestPhone, quote } = draftBooking;
    if (
      !guestName.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail.trim()) ||
      guestPhone.replace(/\D+/g, '').length < 7
    ) {
      setDraftBooking((prev) =>
        prev ? { ...prev, error: copy.bookingForm.invalidFieldsError } : null
      );
      return;
    }
    if (!quote || quote.validationError || quote.availableCount <= 0) {
      setDraftBooking((prev) =>
        prev
          ? { ...prev, error: quote?.validationError || copy.bookingForm.unavailableError }
          : null
      );
      return;
    }
    setDraftBooking((prev) => (prev ? { ...prev, step: 'confirm', error: '' } : null));
  };

  const handleSubmitFinalBookingRequest = async () => {
    if (!draftBooking || !draftBooking.consentChecked || draftBooking.submitting) return;
    setDraftBooking((prev) => (prev ? { ...prev, submitting: true, error: '' } : null));

    try {
      const res = await fetch('/api/ai/booking-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          explicitGuestConfirmation: true,
          roomId: draftBooking.card.id,
          checkIn: draftBooking.checkIn,
          checkOut: draftBooking.checkOut,
          adults: draftBooking.adults,
          children: draftBooking.children,
          guestName: draftBooking.guestName.trim(),
          guestEmail: draftBooking.guestEmail.trim(),
          guestPhone: draftBooking.guestPhone.trim(),
          specialRequests: draftBooking.specialRequests.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.reservation) {
        setDraftBooking((prev) =>
          prev
            ? {
                ...prev,
                submitting: false,
                error: data?.error || copy.networkError,
              }
            : null
        );
        return;
      }

      const r = data.reservation;
      onBookingRequestSubmitted({
        reference: r.reference,
        roomId: r.roomId,
        roomName: r.roomName,
        checkIn: r.checkIn,
        checkOut: r.checkOut,
        nights: r.nights,
        adults: r.adults,
        children: r.children,
        addons: r.addons || [],
        guestName: r.guestName,
        guestEmail: r.guestEmail,
        guestPhone: r.guestPhone,
        specialRequests: r.specialRequests || '',
        totalAmount: r.totalAmount,
        createdAt: r.createdAt,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `conf-${Date.now()}`,
          role: 'assistant',
          content: copy.confirmation.body,
          artifacts: {
            bookingConfirmation: {
              reference: r.reference,
              status: r.status,
              requiresAdminApproval: true,
              roomId: r.roomId,
              roomName: r.roomName,
              checkIn: r.checkIn,
              checkOut: r.checkOut,
              nights: r.nights,
              adults: r.adults,
              children: r.children,
              totalAmount: r.totalAmount,
              currency: r.currency || 'DZD',
              guestName: r.guestName,
            },
          },
        },
      ]);
      setDraftBooking(null);
    } catch {
      setDraftBooking((prev) =>
        prev ? { ...prev, submitting: false, error: copy.networkError } : null
      );
    }
  };

  const handleVerifyBookingStatus = async (e: FormEvent) => {
    e.preventDefault();
    if (!statusRef.trim() || !statusContact.trim() || statusChecking) return;
    setStatusChecking(true);
    setStatusError('');
    try {
      const res = await fetch('/api/ai/booking-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference: statusRef.trim().toUpperCase(),
          verificationContact: statusContact.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.booking) {
        setStatusError(data?.error || copy.networkError);
        return;
      }
      const b = data.booking as AiBookingStatus;
      setMessages((prev) => [
        ...prev,
        {
          id: `stat-${Date.now()}`,
          role: 'assistant',
          content: copy.statusLookup.explanations[b.normalizedStatus] || copy.statusLookup.explanations.other,
          artifacts: { bookingStatus: b },
        },
      ]);
      setStatusWidgetOpen(false);
      setStatusRef('');
      setStatusContact('');
    } catch {
      setStatusError(copy.networkError);
    } finally {
      setStatusChecking(false);
    }
  };

  const handleSubmitHandover = async (msgId: string) => {
    if (!handoverConsent || handoverSending) return;
    setHandoverSending(true);
    setHandoverError('');
    try {
      const res = await fetch('/api/ai/handover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestConsent: true,
          fullName: handoverName.trim(),
          email: handoverEmail.trim(),
          phone: handoverPhone.trim(),
          subject: 'Concierge Handover Request',
          summary: handoverSummary.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.inquiryId) {
        setHandoverError(data?.error || copy.networkError);
        return;
      }
      setHandoverSuccessByMsg((prev) => ({ ...prev, [msgId]: Number(data.inquiryId) }));
      setHandoverOpenId(null);
      setHandoverConsent(false);
    } catch {
      setHandoverError(copy.networkError);
    } finally {
      setHandoverSending(false);
    }
  };

  const openHandoverForm = (msgId: string) => {
    const recentUserNotes = messages
      .filter((m) => m.role === 'user')
      .slice(-3)
      .map((m) => m.content)
      .join(' | ');
    setHandoverSummary((prev) => prev || recentUserNotes);
    setHandoverError('');
    setHandoverOpenId((prev) => (prev === msgId ? null : msgId));
  };

  const statusBadgeClasses = (norm: AiBookingStatus['normalizedStatus']) => {
    if (norm === 'confirmed' || norm === 'checked_in') {
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    }
    if (norm === 'rejected' || norm === 'cancelled') {
      return 'bg-rose-50 text-rose-800 border-rose-200';
    }
    if (norm === 'pending') {
      return 'bg-amber-50 text-amber-900 border-amber-200';
    }
    return 'bg-[#0F1B1B]/[0.06] text-[#3F3D38] border-[#0F1B1B]/10';
  };

  const hideTrigger = open || suppressed;

  return (
    <>
      {/* =====================================================================
          FLOATING LUXURY ENTRY POINT — HOTEL DAR DIAF AI
          Uses the authentic hotel emblem; discreet, zero overlap with MobileBar.
         ===================================================================== */}
      {!hideTrigger && (
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            window.setTimeout(() => inputRef.current?.focus(), 220);
          }}
          aria-label={copy.openAria}
          className={`fixed z-40 end-3.5 md:end-7 inline-flex items-center gap-2.5 rounded-full bg-[#0F1B1B]/95 backdrop-blur-2xl border border-[#D2B484]/50 text-[#F7F3E9] shadow-[0_18px_46px_-12px_rgba(0,0,0,0.9)] hover:border-[#D2B484] hover:bg-[#192D2D] transition-all duration-300 ps-2 pe-3.5 md:pe-4 py-1.5 md:py-2 ${
            mobileBarVisible
              ? 'bottom-[calc(4.35rem+env(safe-area-inset-bottom))] md:bottom-7'
              : 'bottom-[max(1rem,env(safe-area-inset-bottom))] md:bottom-7'
          }`}
        >
          <span className="relative flex items-center justify-center h-9 w-9 md:h-10 md:w-10 rounded-full bg-[#0F1B1B] border border-[#D2B484]/65 shrink-0">
            <img
              src="/assets/media/dar-diaf-map-logo.png"
              alt="Hotel Dar Diaf AI"
              className="h-full w-full rounded-full object-cover"
            />
            <span
              aria-hidden="true"
              className="absolute -bottom-0.5 -end-0.5 h-2.5 w-2.5 rounded-full bg-[#D2B484] ring-2 ring-[#0F1B1B]"
            />
          </span>
          <span className="flex flex-col text-start leading-none">
            <span className="text-[10.5px] md:text-[11px] font-semibold tracking-[0.14em] uppercase text-[#F7F3E9] whitespace-nowrap">
              <span className="hidden sm:inline">{copy.brandName}</span>
              <span className="sm:hidden">{copy.triggerShort}</span>
            </span>
            <span className="hidden md:block mt-0.5 text-[10px] text-[#D2B484]/90 whitespace-nowrap">
              {copy.tagline}
            </span>
          </span>
        </button>
      )}

      {/* =====================================================================
          CONCIERGE INTERFACE — FULL-HEIGHT ON MOBILE, FLOATING PANEL ON DESKTOP
         ===================================================================== */}
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={copy.brandName}
          style={{ colorScheme: 'light' }}
          className="fixed inset-0 md:inset-auto md:bottom-7 md:end-7 z-50 flex flex-col w-full h-[100dvh] md:w-[448px] md:max-w-[calc(100vw-3rem)] md:h-[min(84svh,750px)] bg-[#F7F3E9] text-[#0F1B1B] md:rounded-3xl md:border md:border-white/15 shadow-[0_32px_96px_-18px_rgba(0,0,0,0.88)] overflow-hidden"
        >
          {/* Obsidian Editorial Header */}
          <div className="bg-[#0F1B1B] text-[#F7F3E9] px-3.5 sm:px-5 pt-[max(0.8rem,env(safe-area-inset-top))] pb-3 border-b border-white/[0.08] flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-[#0F1B1B] border border-[#D2B484]/60 overflow-hidden flex items-center justify-center shrink-0">
                <img src="/assets/media/dar-diaf-map-logo.png" alt="Hotel Dar Diaf AI" className="h-full w-full object-cover" />
              </div>
              <div className="min-w-0">
                <p className="text-[10.5px] sm:text-[11px] font-semibold tracking-[0.14em] sm:tracking-[0.16em] uppercase text-[#D2B484] truncate">
                  {copy.brandName}
                </p>
                <p className="text-[11px] sm:text-[11.5px] text-[#C8C5BE] truncate">{copy.tagline}</p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {/* Instant In-Chat Language Switcher (Preserves Conversation Context) */}
              <div
                role="group"
                aria-label="Language"
                className="inline-flex items-center rounded-full bg-white/[0.06] p-0.5 border border-white/[0.08]"
              >
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    data-no-scale
                    data-lang={lang.code}
                    aria-label={lang.nativeName}
                    onClick={() => setLanguage(lang.code as Language)}
                    className={`px-1.5 sm:px-2 py-1 text-[10px] font-semibold rounded-full transition-colors ${
                      language === lang.code
                        ? 'bg-[#D2B484] text-[#0F1B1B]'
                        : 'text-[#B8B6B0] hover:text-[#F7F3E9]'
                    }`}
                  >
                    {lang.shortLabel}
                  </button>
                ))}
              </div>

              {messages.length > 0 && (
                <button
                  type="button"
                  data-no-scale
                  onClick={handleResetConversation}
                  aria-label={copy.clearSessionAria}
                  title={copy.clearSessionLabel}
                  className="inline-flex items-center justify-center h-8 w-8 rounded-full text-[#A9A69F] hover:text-[#F7F3E9] hover:bg-white/[0.08] transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                data-no-scale
                onClick={() => setOpen(false)}
                aria-label={copy.closeAria}
                className="inline-flex items-center justify-center h-8 w-8 rounded-full text-[#C8C5BE] hover:text-[#F7F3E9] hover:bg-white/[0.08] transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Conversation Canvas */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-5 space-y-4">
            {/* Welcome Screen */}
            {messages.length === 0 && !draftBooking && !statusWidgetOpen && (
              <div className="space-y-5 pt-2">
                <div className="bg-[#F7F3E9] rounded-2xl p-5 border border-[#0F1B1B]/[0.07] shadow-[0_12px_30px_-20px_rgba(15, 27, 27,0.16)]">
                  <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#9A7640]">
                    {copy.brandName}
                  </p>
                  <h2 className="mt-2 font-serif text-[22px] sm:text-[24px] leading-snug text-[#0F1B1B] font-normal">
                    {copy.welcomeTitle}
                  </h2>
                  <p className="mt-1 font-serif text-[16px] text-[#7A5D2F] italic">
                    {copy.welcomeSubtitle}
                  </p>
                  <p className="mt-3 text-[12.5px] leading-relaxed text-[#6B6760]">
                    {copy.digitalConciergeNote}
                  </p>
                </div>

                {/* 6 Curated Concierge Quick Actions */}
                <div className="grid grid-cols-2 gap-2">
                  {copy.suggestions.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      data-no-scale
                      onClick={() => sendMessage(s.prompt)}
                      className="text-start px-3.5 py-3 rounded-2xl bg-[#F7F3E9] border border-[#0F1B1B]/[0.08] text-[12.5px] font-medium text-[#0F1B1B] hover:border-[#9A7640]/55 hover:bg-[#F7F3E9] transition-colors shadow-[0_4px_14px_-10px_rgba(15, 27, 27,0.15)] leading-snug"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>

                {/* Discreet Status Tracking Shortcut */}
                <button
                  type="button"
                  data-no-scale
                  onClick={() => {
                    setStatusError('');
                    setStatusWidgetOpen(true);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#0F1B1B]/[0.05] text-[12px] font-medium text-[#3F3D38] hover:bg-[#0F1B1B]/[0.1] transition-colors"
                >
                  <Search className="h-3.5 w-3.5 text-[#9A7640]" aria-hidden="true" />
                  <span>{copy.checkStatusShortcut}</span>
                </button>
              </div>
            )}

            {/* Message History */}
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col gap-2.5 ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[90%] px-4 py-3 text-[13.5px] leading-[1.62] whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-[#0F1B1B] text-[#F7F3E9] rounded-2xl rounded-ee-sm'
                      : msg.isError
                      ? 'bg-rose-50 text-rose-900 border border-rose-200 rounded-2xl rounded-es-sm'
                      : 'bg-[#F7F3E9] text-[#142525] border border-[#0F1B1B]/[0.08] rounded-2xl rounded-es-sm shadow-[0_6px_20px_-14px_rgba(15, 27, 27,0.14)]'
                  }`}
                >
                  {msg.content}

                  {msg.fallbackNotice && (
                    <p className="mt-2.5 pt-2 border-t border-[#0F1B1B]/[0.07] text-[11px] text-[#78746C]">
                      {copy.fallbackBanner}
                    </p>
                  )}

                  {msg.isError && msg.retryPrompt && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        data-no-scale
                        onClick={() => sendMessage(msg.retryPrompt!)}
                        className="px-3.5 py-1.5 rounded-full bg-[#0F1B1B] text-[#F7F3E9] text-xs font-semibold"
                      >
                        {copy.retryLabel}
                      </button>
                      <a
                        href={HOTEL_INFO.receptionPhoneHref}
                        className="px-3 py-1.5 rounded-full bg-[#F7F3E9] border border-rose-200 text-xs font-medium text-rose-900"
                      >
                        {HOTEL_INFO.receptionPhone}
                      </a>
                    </div>
                  )}
                </div>

                {/* Rich Artifact 1: Accommodation Recommendation Cards */}
                {msg.artifacts?.accommodations && msg.artifacts.accommodations.length > 0 && (
                  <div className="w-full space-y-3">
                    {msg.artifacts.accommodations.map((card) => {
                      const loc =
                        language !== 'en' ? ROOM_TRANSLATIONS[language]?.[card.id] : undefined;
                      const displayName = loc?.name || card.name;
                      const displayCategory = loc?.categoryLabel || card.categoryLabel;
                      const displayBeds = loc?.beds || card.beds;
                      const displayHighlights =
                        loc?.highlights?.length
                          ? loc.highlights
                          : card.amenities.slice(0, 3);
                      const localizedCard: AiAccommodationCard = {
                        ...card,
                        name: displayName,
                        categoryLabel: displayCategory,
                        beds: displayBeds,
                      };
                      return (
                      <article
                        key={`${msg.id}-${card.id}`}
                        className="rounded-2xl overflow-hidden bg-[#F7F3E9] border border-[#0F1B1B]/[0.08] shadow-[0_10px_28px_-18px_rgba(15, 27, 27,0.2)]"
                      >
                        <div className="relative aspect-[16/9] bg-[#E9E4DB] overflow-hidden">
                          <ResilientImage
                            src={card.image}
                            alt={displayName}
                            fallbackTitle={displayName}
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#0F1B1B]/80 backdrop-blur-md text-[10px] font-medium text-[#F7F3E9]">
                              {displayCategory}
                            </span>
                            {typeof card.availableCount === 'number' && (
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold backdrop-blur-md ${
                                  card.availableCount > 0
                                    ? 'bg-white/92 text-emerald-800'
                                    : 'bg-rose-50/95 text-rose-800'
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    card.availableCount > 0 ? 'bg-emerald-600' : 'bg-rose-600'
                                  }`}
                                />
                                {card.availableCount > 0
                                  ? copy.card.availableCount(card.availableCount)
                                  : copy.card.unavailable}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="p-3.5 space-y-2.5">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h3 className="font-serif text-[17px] leading-snug text-[#0F1B1B]">
                                {displayName}
                              </h3>
                              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#5B5852] tabular-nums">
                                <span className="inline-flex items-center gap-1">
                                  <Users className="h-3 w-3 text-[#9A7640]" aria-hidden="true" />
                                  {copy.card.upToGuests(card.maxGuests)}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <BedDouble className="h-3 w-3 text-[#9A7640]" aria-hidden="true" />
                                  {displayBeds}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <Maximize2 className="h-3 w-3 text-[#9A7640]" aria-hidden="true" />
                                  <span dir="ltr">{card.sizeSqm} m²</span>
                                </span>
                              </div>
                            </div>

                            {card.pricePerNight > 0 && (
                              <div className="text-end shrink-0 tabular-nums">
                                <p dir="ltr" className="font-serif text-[17px] text-[#0F1B1B] leading-none">
                                  {formatMoney(card.totalAmount ?? card.pricePerNight)}
                                </p>
                                <p className="mt-0.5 text-[10px] text-[#78746C]">
                                  {card.nights
                                    ? copy.card.totalForNights(card.nights)
                                    : copy.card.perNight}
                                </p>
                              </div>
                            )}
                          </div>

                          {displayHighlights.length > 0 && (
                            <p className="text-[11px] text-[#6B6760] line-clamp-2">
                              {displayHighlights.join(' · ')}
                            </p>
                          )}

                          <div className="pt-1 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleStartRequestForCard(localizedCard)}
                              className="flex-1 py-2 px-3 rounded-full bg-[#0F1B1B] text-[#F7F3E9] text-[11.5px] font-semibold hover:bg-[#26262C] transition-colors min-h-[38px]"
                            >
                              {copy.card.requestStay}
                            </button>
                            <button
                              type="button"
                              data-no-scale
                              onClick={() => handleOpenRoomDetails(card)}
                              className="px-3 py-2 rounded-full bg-[#0F1B1B]/[0.06] text-[#0F1B1B] text-[11.5px] font-medium hover:bg-[#0F1B1B]/[0.12] transition-colors min-h-[38px]"
                            >
                              {copy.card.viewDetails}
                            </button>
                          </div>
                        </div>
                      </article>
                      );
                    })}
                  </div>
                )}

                {/* Rich Artifact 1.5: Conversational Booking Summary Preview (Requires Explicit Final Confirmation) */}
                {msg.artifacts?.bookingSummary && !msg.artifacts?.bookingConfirmation && (
                  <div className="w-full rounded-2xl bg-[#F7F3E9] border border-[#9A7640]/35 p-4 space-y-3 shadow-sm">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#9A7640]">
                        {copy.bookingForm.summaryTitle}
                      </p>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[10px] font-semibold text-amber-900">
                        <Clock className="h-3 w-3 text-amber-700" aria-hidden="true" />
                        {copy.confirmation.badge}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-serif text-[17px] text-[#0F1B1B]">
                        {msg.artifacts.bookingSummary.roomName}
                      </h4>
                      <p className="mt-0.5 text-xs text-[#5B5852] tabular-nums">
                        <span dir="ltr">
                          {msg.artifacts.bookingSummary.checkIn} → {msg.artifacts.bookingSummary.checkOut}
                        </span>{' '}
                        · {msg.artifacts.bookingSummary.nights}n ·{' '}
                        {msg.artifacts.bookingSummary.adults}
                        {msg.artifacts.bookingSummary.children > 0
                          ? ` + ${msg.artifacts.bookingSummary.children}`
                          : ''}{' '}
                        ·{' '}
                        <span dir="ltr" className="font-semibold text-[#0F1B1B]">
                          {formatMoney(msg.artifacts.bookingSummary.totalAmount)}
                        </span>
                      </p>
                    </div>

                    <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] leading-relaxed text-amber-950 flex items-start gap-2">
                      <ShieldCheck className="h-3.5 w-3.5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{copy.bookingForm.approvalRuleNotice}</span>
                    </div>

                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => handleLoadBookingSummary(msg.artifacts!.bookingSummary!)}
                        className="w-full py-2.5 px-4 rounded-full bg-[#0F1B1B] text-[#F7F3E9] text-xs font-semibold hover:bg-[#26262C] transition-colors min-h-[40px]"
                      >
                        {copy.bookingForm.reviewSummaryCta}
                      </button>
                      <button
                        type="button"
                        data-no-scale
                        onClick={() => {
                          const s = msg.artifacts!.bookingSummary!;
                          const matched = liveRooms.find((r) => r.id === s.roomId) ?? null;
                          setOpen(false);
                          onContinueInBookingForm(matched, {
                            checkIn: s.checkIn,
                            checkOut: s.checkOut,
                            adults: s.adults,
                            children: s.children,
                          });
                        }}
                        className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-full bg-[#0F1B1B]/[0.05] text-[#0F1B1B] text-xs font-medium hover:bg-[#0F1B1B]/[0.1] transition-colors"
                      >
                        <span>{copy.bookingForm.continueInFormCta}</span>
                        <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Rich Artifact 2: Booking Request Submitted (ALWAYS Pending Administrative Approval) */}
                {msg.artifacts?.bookingConfirmation && (
                  <div className="w-full rounded-2xl bg-[#F7F3E9] border border-amber-300/70 p-4 space-y-3 shadow-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-[10.5px] font-semibold text-amber-900">
                        <Clock className="h-3 w-3 text-amber-700" aria-hidden="true" />
                        {copy.confirmation.badge}
                      </span>
                      <span dir="ltr" className="text-xs font-mono font-semibold text-[#9A7640]">
                        {msg.artifacts.bookingConfirmation.reference}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-serif text-lg text-[#0F1B1B]">
                        {msg.artifacts.bookingConfirmation.roomName}
                      </h4>
                      <p className="mt-0.5 text-xs text-[#5B5852] tabular-nums">
                        <span dir="ltr">
                          {msg.artifacts.bookingConfirmation.checkIn} →{' '}
                          {msg.artifacts.bookingConfirmation.checkOut}
                        </span>{' '}
                        · {msg.artifacts.bookingConfirmation.nights}n ·{' '}
                        <span dir="ltr" className="font-semibold text-[#0F1B1B]">
                          {formatMoney(msg.artifacts.bookingConfirmation.totalAmount)}
                        </span>
                      </p>
                    </div>

                    <button
                      type="button"
                      data-no-scale
                      onClick={() => {
                        setStatusRef(msg.artifacts!.bookingConfirmation!.reference);
                        setStatusError('');
                        setStatusWidgetOpen(true);
                      }}
                      className="w-full py-2 px-3 rounded-full bg-[#0F1B1B]/[0.06] text-[#0F1B1B] text-xs font-medium hover:bg-[#0F1B1B]/[0.12] transition-colors"
                    >
                      {copy.confirmation.checkStatusCta}
                    </button>
                  </div>
                )}

                {/* Rich Artifact 3: Verified Real-Time Booking Status Card */}
                {msg.artifacts?.bookingStatus && (
                  <div className="w-full rounded-2xl bg-[#F7F3E9] border border-[#0F1B1B]/[0.09] p-4 space-y-2.5 shadow-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10.5px] font-semibold ${statusBadgeClasses(
                          msg.artifacts.bookingStatus.normalizedStatus
                        )}`}
                      >
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        {copy.statusLookup.labels[msg.artifacts.bookingStatus.normalizedStatus]}
                      </span>
                      <span dir="ltr" className="text-xs font-mono font-semibold text-[#9A7640]">
                        {msg.artifacts.bookingStatus.reference}
                      </span>
                    </div>
                    <p className="font-serif text-[17px] text-[#0F1B1B]">
                      {msg.artifacts.bookingStatus.roomName}
                    </p>
                    <p className="text-xs text-[#5B5852] tabular-nums">
                      <span dir="ltr">
                        {msg.artifacts.bookingStatus.checkIn} → {msg.artifacts.bookingStatus.checkOut}
                      </span>{' '}
                      ·{' '}
                      <span dir="ltr" className="font-semibold text-[#0F1B1B]">
                        {formatMoney(msg.artifacts.bookingStatus.totalAmount)}
                      </span>
                    </p>
                  </div>
                )}

                {/* Rich Artifact 4: Verified Location & Google Maps Directions Card */}
                {msg.artifacts?.locationCard && (
                  <div className="w-full rounded-2xl bg-[#0F1B1B] text-[#F7F3E9] p-4 space-y-3 border border-white/10">
                    <div>
                      <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#D2B484]">
                        <MapPin className="h-3 w-3" aria-hidden="true" />
                        {copy.location.eyebrow}
                      </p>
                      <p className="mt-1 text-[13px] text-[#ECEAE4]">
                        {msg.artifacts.locationCard.address}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={msg.artifacts.locationCard.directionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-full bg-[#D2B484] text-[#0F1B1B] text-xs font-semibold hover:bg-[#E0C79C] transition-colors"
                      >
                        <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{copy.location.directionsCta}</span>
                      </a>
                      <a
                        href={msg.artifacts.locationCard.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 py-2 px-3 rounded-full bg-white/10 text-[#F7F3E9] text-xs font-medium hover:bg-white/15 transition-colors"
                      >
                        <span>{copy.location.openMapsCta}</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                )}

                {/* Rich Artifact 5: Reception Handover Card */}
                {msg.artifacts?.handoverCard && (
                  <div className="w-full rounded-2xl bg-[#F7F3E9] border border-[#0F1B1B]/[0.09] p-4 space-y-3 shadow-sm">
                    <div>
                      <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#9A7640]">
                        {copy.handover.eyebrow}
                      </p>
                      <h4 className="mt-0.5 font-serif text-[17px] text-[#0F1B1B]">
                        {copy.handover.title}
                      </h4>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={HOTEL_INFO.receptionPhoneHref}
                        className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-full bg-[#0F1B1B] text-[#F7F3E9] text-xs font-semibold hover:bg-[#26262C]"
                      >
                        <Phone className="h-3.5 w-3.5 text-[#D2B484]" aria-hidden="true" />
                        <span>{copy.handover.callReception}</span>
                      </a>
                      <a
                        href={HOTEL_INFO.restaurantPhoneHref}
                        className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-full bg-[#0F1B1B]/[0.06] text-[#0F1B1B] text-xs font-medium hover:bg-[#0F1B1B]/[0.12]"
                      >
                        <Phone className="h-3.5 w-3.5 text-[#9A7640]" aria-hidden="true" />
                        <span>{copy.handover.callDining}</span>
                      </a>
                    </div>

                    {msg.artifacts.handoverCard.submitted && msg.artifacts.handoverCard.inquiryId ? (
                      <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-900">
                        {copy.handover.sentSuccess(msg.artifacts.handoverCard.inquiryId)}
                      </div>
                    ) : handoverSuccessByMsg[msg.id] ? (
                      <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-900">
                        {copy.handover.sentSuccess(handoverSuccessByMsg[msg.id])}
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          data-no-scale
                          onClick={() => openHandoverForm(msg.id)}
                          className="w-full py-2 px-3 rounded-full border border-[#0F1B1B]/15 text-xs font-medium text-[#0F1B1B] hover:bg-[#F7F3E9]"
                        >
                          {copy.handover.forwardToggle}
                        </button>

                        {handoverOpenId === msg.id && (
                          <div className="pt-2 space-y-2.5 border-t border-[#0F1B1B]/[0.08]">
                            {handoverError && (
                              <p className="text-xs text-rose-700 bg-rose-50 px-2.5 py-1.5 rounded-lg">
                                {handoverError}
                              </p>
                            )}
                            <input
                              type="text"
                              value={handoverName}
                              onChange={(e) => setHandoverName(e.target.value)}
                              placeholder={copy.bookingForm.fullName}
                              className="w-full px-3 py-2 text-xs bg-[#F7F3E9] border border-[#0F1B1B]/12 rounded-xl focus:border-[#9A7640] focus:outline-none"
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="email"
                                dir="ltr"
                                value={handoverEmail}
                                onChange={(e) => setHandoverEmail(e.target.value)}
                                placeholder={copy.bookingForm.email}
                                className="w-full px-3 py-2 text-xs bg-[#F7F3E9] border border-[#0F1B1B]/12 rounded-xl focus:border-[#9A7640] focus:outline-none"
                              />
                              <input
                                type="tel"
                                dir="ltr"
                                value={handoverPhone}
                                onChange={(e) => setHandoverPhone(e.target.value)}
                                placeholder={copy.bookingForm.phone}
                                className="w-full px-3 py-2 text-xs bg-[#F7F3E9] border border-[#0F1B1B]/12 rounded-xl focus:border-[#9A7640] focus:outline-none"
                              />
                            </div>
                            <textarea
                              rows={2}
                              value={handoverSummary}
                              onChange={(e) => setHandoverSummary(e.target.value)}
                              placeholder={copy.handover.summaryPlaceholder}
                              className="w-full px-3 py-2 text-xs bg-[#F7F3E9] border border-[#0F1B1B]/12 rounded-xl focus:border-[#9A7640] focus:outline-none resize-none"
                            />
                            <label className="flex items-start gap-2 text-[11px] text-[#5B5852] cursor-pointer">
                              <input
                                type="checkbox"
                                checked={handoverConsent}
                                onChange={(e) => setHandoverConsent(e.target.checked)}
                                className="mt-0.5 accent-[#0F1B1B]"
                              />
                              <span>{copy.handover.consentLabel}</span>
                            </label>
                            <button
                              type="button"
                              disabled={!handoverConsent || handoverSending}
                              onClick={() => handleSubmitHandover(msg.id)}
                              className="w-full py-2.5 rounded-full bg-[#0F1B1B] text-[#F7F3E9] text-xs font-semibold disabled:opacity-45"
                            >
                              {handoverSending ? copy.bookingForm.submitting : copy.handover.sendToReceptionCta}
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}

            {/* Interactive Inline Guided Booking Request Card (Path A in-chat + Path B main BookingModal) */}
            {draftBooking && (
              <div className="rounded-2xl bg-[#F7F3E9] border border-[#9A7640]/35 p-4 space-y-3.5 shadow-[0_14px_34px_-18px_rgba(15, 27, 27,0.22)]">
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#0F1B1B]/[0.08]">
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#9A7640]">
                      {draftBooking.step === 'details'
                        ? copy.bookingForm.title
                        : copy.bookingForm.summaryTitle}
                    </p>
                    <h4 className="mt-0.5 font-serif text-lg text-[#0F1B1B]">
                      {draftBooking.card.name}
                    </h4>
                  </div>
                  <button
                    type="button"
                    data-no-scale
                    onClick={() => setDraftBooking(null)}
                    aria-label={copy.bookingForm.cancel}
                    className="h-7 w-7 rounded-full bg-[#0F1B1B]/[0.06] text-[#5B5852] inline-flex items-center justify-center hover:text-[#0F1B1B]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                {draftBooking.error && (
                  <div className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-800">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{draftBooking.error}</span>
                  </div>
                )}

                {draftBooking.step === 'details' ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-xl bg-[#F7F3E9] border border-[#0F1B1B]/10 px-3 py-2">
                        <label className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#9A7640]">
                          <Calendar className="h-3 w-3" aria-hidden="true" />
                          {copy.bookingForm.checkIn}
                        </label>
                        <input
                          type="date"
                          min={offsetIsoDate(0)}
                          value={draftBooking.checkIn}
                          onChange={(e) => {
                            const nextIn = e.target.value;
                            setDraftBooking((prev) => {
                              if (!prev) return null;
                              let nextOut = prev.checkOut;
                              if (nextIn >= nextOut) {
                                const d = new Date(`${nextIn}T00:00:00`);
                                d.setDate(d.getDate() + 1);
                                nextOut = d.toISOString().split('T')[0];
                              }
                              return { ...prev, checkIn: nextIn, checkOut: nextOut };
                            });
                          }}
                          className="mt-0.5 w-full bg-transparent text-xs font-medium text-[#0F1B1B] focus:outline-none [color-scheme:light] tabular-nums"
                        />
                      </div>
                      <div className="rounded-xl bg-[#F7F3E9] border border-[#0F1B1B]/10 px-3 py-2">
                        <label className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#9A7640]">
                          <Calendar className="h-3 w-3" aria-hidden="true" />
                          {copy.bookingForm.checkOut}
                        </label>
                        <input
                          type="date"
                          min={draftBooking.checkIn}
                          value={draftBooking.checkOut}
                          onChange={(e) =>
                            setDraftBooking((prev) =>
                              prev ? { ...prev, checkOut: e.target.value } : null
                            )
                          }
                          className="mt-0.5 w-full bg-transparent text-xs font-medium text-[#0F1B1B] focus:outline-none [color-scheme:light] tabular-nums"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex items-center justify-between rounded-xl bg-[#F7F3E9] border border-[#0F1B1B]/10 px-3 py-2">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#78746C]">
                            {copy.bookingForm.adults}
                          </p>
                          <p className="text-xs font-semibold text-[#0F1B1B] tabular-nums">
                            {draftBooking.adults}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            data-no-scale
                            disabled={draftBooking.adults <= 1}
                            onClick={() =>
                              setDraftBooking((p) =>
                                p ? { ...p, adults: Math.max(1, p.adults - 1) } : null
                              )
                            }
                            className="h-6 w-6 rounded-full bg-[#F7F3E9] border border-[#0F1B1B]/10 inline-flex items-center justify-center disabled:opacity-30"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            data-no-scale
                            disabled={
                              draftBooking.adults + draftBooking.children >=
                              draftBooking.card.maxGuests
                            }
                            onClick={() =>
                              setDraftBooking((p) =>
                                p
                                  ? {
                                      ...p,
                                      adults: Math.min(
                                        p.card.maxGuests - p.children,
                                        p.adults + 1
                                      ),
                                    }
                                  : null
                              )
                            }
                            className="h-6 w-6 rounded-full bg-[#F7F3E9] border border-[#0F1B1B]/10 inline-flex items-center justify-center disabled:opacity-30"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between rounded-xl bg-[#F7F3E9] border border-[#0F1B1B]/10 px-3 py-2">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#78746C]">
                            {copy.bookingForm.children}
                          </p>
                          <p className="text-xs font-semibold text-[#0F1B1B] tabular-nums">
                            {draftBooking.children}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            data-no-scale
                            disabled={draftBooking.children <= 0}
                            onClick={() =>
                              setDraftBooking((p) =>
                                p ? { ...p, children: Math.max(0, p.children - 1) } : null
                              )
                            }
                            className="h-6 w-6 rounded-full bg-[#F7F3E9] border border-[#0F1B1B]/10 inline-flex items-center justify-center disabled:opacity-30"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            data-no-scale
                            disabled={
                              draftBooking.adults + draftBooking.children >=
                              draftBooking.card.maxGuests
                            }
                            onClick={() =>
                              setDraftBooking((p) =>
                                p
                                  ? {
                                      ...p,
                                      children: Math.min(
                                        p.card.maxGuests - p.adults,
                                        p.children + 1
                                      ),
                                    }
                                  : null
                              )
                            }
                            className="h-6 w-6 rounded-full bg-[#F7F3E9] border border-[#0F1B1B]/10 inline-flex items-center justify-center disabled:opacity-30"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Live Quote Pill */}
                    <div className="rounded-xl bg-[#F7F3E9] px-3 py-2 flex items-center justify-between text-xs tabular-nums">
                      {draftBooking.loadingQuote ? (
                        <span className="inline-flex items-center gap-1.5 text-[#78746C]">
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#9A7640]" />
                          <span>{copy.thinkingLabel}</span>
                        </span>
                      ) : draftBooking.quote && !draftBooking.quote.validationError ? (
                        <>
                          <span
                            className={
                              draftBooking.quote.availableCount > 0
                                ? 'text-emerald-700 font-medium'
                                : 'text-rose-700 font-medium'
                            }
                          >
                            {draftBooking.quote.availableCount > 0
                              ? copy.card.availableCount(draftBooking.quote.availableCount)
                              : copy.card.unavailable}
                          </span>
                          <span dir="ltr" className="font-serif text-base text-[#0F1B1B]">
                            {formatMoney(draftBooking.quote.totalAmount)}
                          </span>
                        </>
                      ) : (
                        <span className="text-amber-800">
                          {draftBooking.quote?.validationError || copy.bookingForm.unavailableError}
                        </span>
                      )}
                    </div>

                    <input
                      type="text"
                      value={draftBooking.guestName}
                      onChange={(e) =>
                        setDraftBooking((p) => (p ? { ...p, guestName: e.target.value } : null))
                      }
                      placeholder={copy.bookingForm.fullName}
                      className="w-full px-3.5 py-2.5 text-xs bg-[#F7F3E9] border border-[#0F1B1B]/12 rounded-xl focus:border-[#9A7640] focus:outline-none"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="email"
                        dir="ltr"
                        value={draftBooking.guestEmail}
                        onChange={(e) =>
                          setDraftBooking((p) => (p ? { ...p, guestEmail: e.target.value } : null))
                        }
                        placeholder={copy.bookingForm.email}
                        className="w-full px-3 py-2.5 text-xs bg-[#F7F3E9] border border-[#0F1B1B]/12 rounded-xl focus:border-[#9A7640] focus:outline-none"
                      />
                      <input
                        type="tel"
                        dir="ltr"
                        value={draftBooking.guestPhone}
                        onChange={(e) =>
                          setDraftBooking((p) => (p ? { ...p, guestPhone: e.target.value } : null))
                        }
                        placeholder={copy.bookingForm.phone}
                        className="w-full px-3 py-2.5 text-xs bg-[#F7F3E9] border border-[#0F1B1B]/12 rounded-xl focus:border-[#9A7640] focus:outline-none"
                      />
                    </div>
                    <input
                      type="text"
                      value={draftBooking.specialRequests}
                      onChange={(e) =>
                        setDraftBooking((p) =>
                          p ? { ...p, specialRequests: e.target.value } : null
                        )
                      }
                      placeholder={copy.bookingForm.specialRequestsPlaceholder}
                      className="w-full px-3.5 py-2.5 text-xs bg-[#F7F3E9] border border-[#0F1B1B]/12 rounded-xl focus:border-[#9A7640] focus:outline-none"
                    />

                    <div className="flex flex-col gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleReviewDraftSummary}
                        className="w-full py-2.5 px-4 rounded-full bg-[#0F1B1B] text-[#F7F3E9] text-xs font-semibold hover:bg-[#26262C] transition-colors min-h-[42px]"
                      >
                        {copy.bookingForm.reviewSummaryCta}
                      </button>
                      <button
                        type="button"
                        data-no-scale
                        onClick={() =>
                          handleContinueInMainBooking(draftBooking.card, {
                            checkIn: draftBooking.checkIn,
                            checkOut: draftBooking.checkOut,
                            adults: draftBooking.adults,
                            children: draftBooking.children,
                          })
                        }
                        className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-full bg-[#0F1B1B]/[0.05] text-[#0F1B1B] text-xs font-medium hover:bg-[#0F1B1B]/[0.1] transition-colors"
                      >
                        <span>{copy.bookingForm.continueInFormCta}</span>
                        <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="rounded-xl bg-[#F7F3E9] p-3.5 space-y-1.5 text-xs tabular-nums">
                      <div className="flex justify-between gap-2">
                        <span className="text-[#6B6760]">{copy.bookingForm.checkIn} / {copy.bookingForm.checkOut}</span>
                        <span dir="ltr" className="font-medium text-[#0F1B1B]">
                          {draftBooking.checkIn} → {draftBooking.checkOut} ({draftBooking.quote?.nights}n)
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#6B6760]">{copy.bookingForm.adults} / {copy.bookingForm.children}</span>
                        <span className="font-medium text-[#0F1B1B]">
                          {draftBooking.adults} + {draftBooking.children}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#6B6760]">{copy.bookingForm.fullName}</span>
                        <span className="font-medium text-[#0F1B1B] truncate">{draftBooking.guestName}</span>
                      </div>
                      <div className="pt-2 mt-1 border-t border-[#0F1B1B]/[0.08] flex justify-between items-baseline">
                        <span className="font-semibold text-[#0F1B1B]">Total</span>
                        <span dir="ltr" className="font-serif text-lg text-[#0F1B1B]">
                          {formatMoney(draftBooking.quote?.totalAmount ?? 0)}
                        </span>
                      </div>
                    </div>

                    <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2.5 text-[11.5px] leading-relaxed text-amber-950 flex items-start gap-2">
                      <ShieldCheck className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{copy.bookingForm.approvalRuleNotice}</span>
                    </div>

                    <label className="flex items-start gap-2 text-[11.5px] text-[#3F3D38] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draftBooking.consentChecked}
                        onChange={(e) =>
                          setDraftBooking((p) =>
                            p ? { ...p, consentChecked: e.target.checked } : null
                          )
                        }
                        className="mt-0.5 accent-[#0F1B1B]"
                      />
                      <span>{copy.bookingForm.explicitConsentLabel}</span>
                    </label>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        data-no-scale
                        onClick={() =>
                          setDraftBooking((p) => (p ? { ...p, step: 'details' } : null))
                        }
                        className="px-4 py-2.5 rounded-full bg-[#0F1B1B]/[0.06] text-xs font-medium text-[#0F1B1B]"
                      >
                        {copy.bookingForm.editDetails}
                      </button>
                      <button
                        type="button"
                        disabled={!draftBooking.consentChecked || draftBooking.submitting}
                        onClick={handleSubmitFinalBookingRequest}
                        className="flex-1 py-2.5 px-4 rounded-full bg-[#0F1B1B] text-[#F7F3E9] text-xs font-semibold hover:bg-[#26262C] disabled:opacity-45 min-h-[42px]"
                      >
                        {draftBooking.submitting
                          ? copy.bookingForm.submitting
                          : copy.bookingForm.submitFinalCta}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Secure Verified Booking Status Lookup Widget */}
            {statusWidgetOpen && (
              <form
                onSubmit={handleVerifyBookingStatus}
                className="rounded-2xl bg-[#F7F3E9] border border-[#0F1B1B]/[0.1] p-4 space-y-3 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-serif text-[17px] text-[#0F1B1B]">
                      {copy.statusLookup.title}
                    </h4>
                    <p className="mt-0.5 text-[11.5px] text-[#6B6760]">
                      {copy.statusLookup.subtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    data-no-scale
                    onClick={() => setStatusWidgetOpen(false)}
                    className="h-7 w-7 rounded-full bg-[#0F1B1B]/[0.06] inline-flex items-center justify-center"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                {statusError && (
                  <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl">
                    {statusError}
                  </p>
                )}

                <input
                  type="text"
                  dir="ltr"
                  required
                  value={statusRef}
                  onChange={(e) => setStatusRef(e.target.value)}
                  placeholder={copy.statusLookup.referencePlaceholder}
                  className="w-full px-3.5 py-2.5 text-xs bg-[#F7F3E9] border border-[#0F1B1B]/12 rounded-xl focus:border-[#9A7640] focus:outline-none font-mono"
                />
                <input
                  type="text"
                  dir="ltr"
                  required
                  value={statusContact}
                  onChange={(e) => setStatusContact(e.target.value)}
                  placeholder={copy.statusLookup.contactPlaceholder}
                  className="w-full px-3.5 py-2.5 text-xs bg-[#F7F3E9] border border-[#0F1B1B]/12 rounded-xl focus:border-[#9A7640] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={statusChecking}
                  className="w-full py-2.5 px-4 rounded-full bg-[#0F1B1B] text-[#F7F3E9] text-xs font-semibold hover:bg-[#26262C] disabled:opacity-45"
                >
                  {statusChecking ? copy.statusLookup.checking : copy.statusLookup.verifyCta}
                </button>
              </form>
            )}

            {/* Elegant Loading Indicator */}
            {sending && (
              <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#F7F3E9] border border-[#0F1B1B]/[0.08] text-xs text-[#6B6760] shadow-xs">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#9A7640]" aria-hidden="true" />
                <span>{copy.thinkingLabel}</span>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Input Bar with Mobile Safe-Area Support */}
          <form
            onSubmit={handleFormSubmit}
            className="bg-[#F7F3E9] border-t border-[#0F1B1B]/[0.08] px-3.5 sm:px-4 pt-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] shrink-0"
          >
            <div className="flex items-center gap-2 rounded-full bg-[#EFE9DA] border border-[#0F1B1B]/[0.08] focus-within:border-[#9A7640] ps-4 pe-1.5 py-1.5 transition-colors">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={copy.inputPlaceholder}
                maxLength={1200}
                disabled={sending}
                dir={isRtl ? 'rtl' : 'ltr'}
                className="flex-1 min-w-0 bg-transparent text-[13.5px] text-[#0F1B1B] placeholder:text-[#7A766E] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim() || sending}
                aria-label={copy.sendAria}
                className="inline-flex items-center justify-center h-9 w-9 rounded-full bg-[#0F1B1B] text-[#D2B484] hover:bg-[#26262C] disabled:opacity-35 transition-colors shrink-0"
              >
                <Send className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
