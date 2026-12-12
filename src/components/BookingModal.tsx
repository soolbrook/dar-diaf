import { useState, useEffect, useMemo, FormEvent } from 'react';
import {
  X,
  CheckCircle2,
  Calendar,
  ArrowRight,
  ArrowLeft,
  Tag,
  Loader2,
  ShieldCheck,
  Minus,
  Plus,
  ChevronDown,
} from 'lucide-react';
import { Room, Reservation } from '../data/hotelData';
import { useLanguage } from '../i18n/LanguageContext';
import { usePublicSite } from '../context/PublicSiteContext';
import { LUXURY_COPY } from '../i18n/luxuryCopy';
import { ResilientImage } from './ResilientImage';

interface BookingModalProps {
  isOpen: boolean;
  initialRoom: Room | null;
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialAdults?: number;
  initialChildren?: number;
  initialPromoCode?: string;
  onClose: () => void;
  onConfirmReservation: (reservation: Reservation) => void;
}

function formatDateOffset(daysFromToday: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return date.toISOString().split('T')[0];
}

function calculateNights(checkIn: string, checkOut: string): number {
  const start = new Date(`${checkIn}T00:00:00`);
  const end = new Date(`${checkOut}T00:00:00`);
  const diffMs = end.getTime() - start.getTime();
  return Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24)));
}

export function BookingModal({
  isOpen,
  initialRoom,
  initialCheckIn,
  initialCheckOut,
  initialAdults,
  initialChildren,
  initialPromoCode,
  onClose,
  onConfirmReservation,
}: BookingModalProps) {
  const { t, language, localizeRoom, localizeAddon } = useLanguage();
  const lx = LUXURY_COPY[language].booking;
  const { rooms: liveRooms, addons: liveAddons, promotions, settings, formatMoney } = usePublicSite();

  const selectableRooms = useMemo(() => {
    const orderedIds = ['deluxe-garden-view', 'courtyard-premier-king', 'sunset-terrace-suite'];
    const picked = orderedIds
      .map((id) => liveRooms.find((r) => r.id === id))
      .filter((r): r is (typeof liveRooms)[number] => Boolean(r));
    return picked.length > 0 ? picked : liveRooms.slice(0, 3);
  }, [liveRooms]);

  const [step, setStep] = useState<1 | 2>(1);
  const [extrasOpen, setExtrasOpen] = useState(false);

  const [selectedRoomId, setSelectedRoomId] = useState<string>(
    initialRoom?.id && selectableRooms.some((r) => r.id === initialRoom.id)
      ? initialRoom.id
      : selectableRooms[0]?.id ?? ''
  );
  const [checkIn, setCheckIn] = useState<string>(() => formatDateOffset(1));
  const [checkOut, setCheckOut] = useState<string>(() => formatDateOffset(4));
  const [adults, setAdults] = useState<number>(2);
  const [children, setChildren] = useState<number>(0);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [promoCode, setPromoCode] = useState<string>('');
  const [guestName, setGuestName] = useState<string>('');
  const [guestEmail, setGuestEmail] = useState<string>('');
  const [guestPhone, setGuestPhone] = useState<string>('');
  const [specialRequests, setSpecialRequests] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [confirmed, setConfirmed] = useState<Reservation | null>(null);
  const [serverQuote, setServerQuote] = useState<{
    roomSubtotal: number;
    addonsSubtotal: number;
    discountAmount: number;
    taxAmount: number;
    totalAmount: number;
    availableCount: number;
    appliedPromo: { code: string; title: string; discountAmount: number } | null;
    validationError?: string;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setExtrasOpen(Boolean(initialPromoCode));
      if (initialRoom?.id && selectableRooms.some((r) => r.id === initialRoom.id)) {
        setSelectedRoomId(initialRoom.id);
      } else if (initialAdults && initialAdults > 2) {
        const fitting = selectableRooms.find((r) => r.maxGuests >= initialAdults);
        setSelectedRoomId(fitting?.id ?? selectableRooms[0]?.id ?? '');
      } else {
        setSelectedRoomId(selectableRooms[0]?.id ?? '');
      }
      if (initialCheckIn) setCheckIn(initialCheckIn);
      if (initialCheckOut) setCheckOut(initialCheckOut);
      if (typeof initialAdults === 'number' && initialAdults >= 1) setAdults(initialAdults);
      if (typeof initialChildren === 'number' && initialChildren >= 0) setChildren(initialChildren);
      if (initialPromoCode !== undefined) setPromoCode(initialPromoCode);
      setError('');
      setConfirmed(null);
    }
  }, [isOpen, initialRoom, initialCheckIn, initialCheckOut, initialAdults, initialChildren, initialPromoCode, selectableRooms]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const rawActiveRoom = useMemo(
    () => selectableRooms.find((r) => r.id === selectedRoomId) ?? selectableRooms[0],
    [selectedRoomId, selectableRooms]
  );
  const activeRoom = localizeRoom(rawActiveRoom);

  useEffect(() => {
    if (!activeRoom) return;
    if (adults + children > activeRoom.maxGuests) {
      setAdults(Math.min(adults, activeRoom.maxGuests));
      setChildren(Math.max(0, activeRoom.maxGuests - Math.min(adults, activeRoom.maxGuests)));
    }
  }, [activeRoom, adults, children]);

  const nights = useMemo(() => calculateNights(checkIn, checkOut), [checkIn, checkOut]);

  useEffect(() => {
    if (!isOpen || !selectedRoomId || nights < 1) {
      setServerQuote(null);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch('/api/public/quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            roomId: selectedRoomId,
            checkIn,
            checkOut,
            addons: selectedAddons,
            promoCode,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          setServerQuote(data);
        }
      } catch {
        // Fallback to local calculation
      }
    }, 180);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [isOpen, selectedRoomId, checkIn, checkOut, selectedAddons, promoCode, nights]);

  const pricing = useMemo(() => {
    if (serverQuote && !serverQuote.validationError) {
      return {
        roomSubtotal: serverQuote.roomSubtotal,
        addonsSubtotal: serverQuote.addonsSubtotal,
        discountAmount: serverQuote.discountAmount,
        taxesAndFees: serverQuote.taxAmount,
        total: serverQuote.totalAmount,
      };
    }
    const validNights = Math.max(1, nights);
    const roomSubtotal = activeRoom.pricePerNight * validNights;
    const addonsSubtotal = selectedAddons.reduce((sum, addonId) => {
      const addon = liveAddons.find((a) => a.id === addonId);
      if (!addon) return sum;
      return sum + (addon.billing === 'per_night' ? addon.price * validNights : addon.price);
    }, 0);
    const taxesAndFees = Math.round(((roomSubtotal + addonsSubtotal) * (settings.taxRatePercent ?? 9)) / 100);
    const total = roomSubtotal + addonsSubtotal + taxesAndFees;
    return { roomSubtotal, addonsSubtotal, discountAmount: 0, taxesAndFees, total };
  }, [serverQuote, activeRoom.pricePerNight, nights, selectedAddons, liveAddons, settings.taxRatePercent]);

  if (!isOpen || !activeRoom) return null;

  const isUnavailable = serverQuote !== null && !serverQuote.validationError && serverQuote.availableCount === 0;

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleContinueToStep2 = () => {
    if (nights < 1) {
      setError(t.booking.errNights);
      return;
    }
    if (adults + children > activeRoom.maxGuests) {
      setError(t.booking.errCapacity(activeRoom.maxGuests));
      return;
    }
    if (isUnavailable) {
      setError(lx.unavailableDates);
      return;
    }
    setError('');
    setStep(2);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      handleContinueToStep2();
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!guestName.trim()) {
      setError(t.booking.errGuestName);
      return;
    }
    if (!emailRegex.test(guestEmail.trim())) {
      setError(t.booking.errGuestEmail);
      return;
    }
    if (guestPhone.trim().length < 7) {
      setError(t.booking.errGuestPhone);
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/public/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId: activeRoom.id,
          checkIn,
          checkOut,
          adults,
          children,
          addons: selectedAddons,
          promoCode: promoCode.trim(),
          guestName: guestName.trim(),
          guestEmail: guestEmail.trim(),
          guestPhone: guestPhone.trim(),
          specialRequests: specialRequests.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Could not complete reservation. Please check dates and try again.');
        setSubmitting(false);
        return;
      }
      const reservation: Reservation = {
        reference: data.reference,
        roomId: data.roomId,
        roomName: activeRoom.name,
        checkIn: data.checkIn,
        checkOut: data.checkOut,
        nights: data.nights,
        adults: data.adults,
        children: data.children,
        addons: data.addons ?? selectedAddons,
        guestName: data.guestName,
        guestEmail: data.guestEmail,
        guestPhone: data.guestPhone,
        specialRequests: data.specialRequests ?? '',
        totalAmount: data.totalAmount,
        createdAt: data.createdAt,
      };
      setConfirmed(reservation);
      onConfirmReservation(reservation);
    } catch {
      setError('Network error while connecting to Hotel Dar Diaf reservations desk. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6 bg-[#0F1B1B]/75 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        style={{ colorScheme: 'light' }}
        className="relative w-full max-w-4xl max-h-[93vh] overflow-y-auto bg-[#F7F3E9] text-[#0F1B1B] rounded-t-3xl sm:rounded-3xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Clean Header with 2-Step Indicator */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 px-5 sm:px-8 py-4 sm:py-5 bg-[#F7F3E9]/95 backdrop-blur-xl border-b border-[#0F1B1B]/[0.08]">
          <div>
            <p className="text-[10.5px] font-semibold tracking-[0.18em] uppercase text-[#9A7640]">
              {t.booking.eyebrow}
            </p>
            <h2
              id="booking-modal-title"
              className="mt-0.5 font-serif text-2xl sm:text-[28px] text-[#0F1B1B] font-normal tracking-[-0.02em]"
            >
              {confirmed ? t.booking.titleConfirm : t.booking.titleReserve}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {!confirmed && (
              <div className="hidden sm:inline-flex items-center gap-1 p-1 rounded-full bg-[#0F1B1B]/[0.06] text-xs">
                <button
                  type="button"
                  data-no-scale
                  onClick={() => setStep(1)}
                  className={`px-3.5 py-1.5 rounded-full font-medium transition-colors ${
                    step === 1
                      ? 'bg-[#F7F3E9] text-[#0F1B1B] shadow-sm font-semibold'
                      : 'text-[#6B6760] hover:text-[#0F1B1B]'
                  }`}
                >
                  {lx.stepStay}
                </button>
                <button
                  type="button"
                  data-no-scale
                  onClick={handleContinueToStep2}
                  className={`px-3.5 py-1.5 rounded-full font-medium transition-colors ${
                    step === 2
                      ? 'bg-[#F7F3E9] text-[#0F1B1B] shadow-sm font-semibold'
                      : 'text-[#6B6760] hover:text-[#0F1B1B]'
                  }`}
                >
                  {lx.stepDetails}
                </button>
              </div>
            )}

            <button
              type="button"
              data-no-scale
              onClick={onClose}
              aria-label={t.rooms.close}
              className="inline-flex items-center justify-center h-10 w-10 rounded-full bg-[#0F1B1B]/[0.06] text-[#0F1B1B] hover:bg-[#0F1B1B]/[0.12] transition-colors shrink-0"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Mobile Step Pill Strip */}
        {!confirmed && (
          <div className="sm:hidden px-5 pt-4">
            <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[#0F1B1B]/[0.06] text-xs">
              <button
                type="button"
                data-no-scale
                onClick={() => setStep(1)}
                className={`py-2 rounded-full font-medium transition-colors ${
                  step === 1 ? 'bg-[#F7F3E9] text-[#0F1B1B] font-semibold shadow-sm' : 'text-[#6B6760]'
                }`}
              >
                {lx.stepStay}
              </button>
              <button
                type="button"
                data-no-scale
                onClick={handleContinueToStep2}
                className={`py-2 rounded-full font-medium transition-colors ${
                  step === 2 ? 'bg-[#F7F3E9] text-[#0F1B1B] font-semibold shadow-sm' : 'text-[#6B6760]'
                }`}
              >
                {lx.stepDetails}
              </button>
            </div>
          </div>
        )}

        {confirmed ? (
          <div className="p-6 sm:p-10 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-6 border-b border-[#0F1B1B]/[0.09]">
              <span className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-emerald-600/12 text-emerald-700 shrink-0">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-mono font-semibold text-[#9A7640] tracking-wider uppercase">
                  {t.booking.confirmationNumber} ·{' '}
                  <span dir="ltr" className="inline-block">
                    {confirmed.reference}
                  </span>
                </p>
                <h3 className="mt-1 font-serif text-2xl sm:text-3xl text-[#0F1B1B] font-normal">
                  {t.booking.welcomeMessage(confirmed.guestName)}
                </h3>
                <p className="mt-1 text-sm text-[#5B5852]">
                  {t.booking.receiptPrepared}{' '}
                  <span dir="ltr" className="text-[#0F1B1B] font-medium inline-block">
                    {confirmed.guestEmail}
                  </span>
                  .
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 bg-[#F7F3E9] rounded-2xl p-6 shadow-sm border border-[#0F1B1B]/[0.06] tabular-nums">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#78746C]">
                  {t.booking.residence}
                </p>
                <p className="mt-1 font-serif text-lg text-[#0F1B1B]">{confirmed.roomName}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#78746C]">
                  {t.booking.stayDates}
                </p>
                <p dir="ltr" className="mt-1 text-sm font-medium text-[#0F1B1B] inline-block">
                  {confirmed.checkIn} → {confirmed.checkOut}
                </p>
                <p className="text-xs text-[#6B6760]">{t.contact.nights(confirmed.nights)}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#78746C]">
                  {t.booking.guestsLabel}
                </p>
                <p className="mt-1 text-sm font-medium text-[#0F1B1B]">
                  {t.contact.adults(confirmed.adults)}
                  {confirmed.children > 0 ? `, ${t.contact.children(confirmed.children)}` : ''}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#78746C]">
                  {t.booking.totalReserved}
                </p>
                <p dir="ltr" className="mt-1 font-serif text-2xl text-[#9A7640] inline-block">
                  {formatMoney(confirmed.totalAmount)}
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-7 py-3.5 bg-[#0F1B1B] text-[#F7F3E9] text-sm font-semibold rounded-full hover:bg-[#26262C] transition-colors min-h-[48px]"
              >
                {t.booking.returnButton}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-8">
            {error && (
              <div
                role="alert"
                className="mb-6 px-4 py-3 text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-xl"
              >
                {error}
              </div>
            )}

            {serverQuote?.validationError && (
              <div className="mb-6 px-4 py-3 text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-xl">
                {serverQuote.validationError}
              </div>
            )}

            {isUnavailable && (
              <div className="mb-6 px-4 py-3 text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-xl">
                {lx.unavailableDates}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Interactive Guided Column (7 cols) */}
              <div className="lg:col-span-7 space-y-6">
                {step === 1 ? (
                  <>
                    {/* Residence Selector */}
                    <div>
                      <label
                        htmlFor="booking-room"
                        className="block text-[11px] font-semibold tracking-[0.14em] uppercase text-[#78746C] mb-2"
                      >
                        {t.booking.selectResidence}
                      </label>
                      <select
                        id="booking-room"
                        value={selectedRoomId}
                        onChange={(e) => setSelectedRoomId(e.target.value)}
                        className="w-full px-4 py-3.5 bg-[#F7F3E9] border border-[#0F1B1B]/12 rounded-xl text-[14.5px] font-medium text-[#0F1B1B] focus:border-[#9A7640] focus:outline-none shadow-xs"
                      >
                        {selectableRooms.map((raw) => {
                          const room = localizeRoom(raw);
                          return (
                            <option key={room.id} value={room.id}>
                              {room.name} — {formatMoney(room.pricePerNight)} / {t.booking.perNightShort} (
                              {t.booking.upToShort(room.maxGuests)})
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    {/* Dates Pair */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="bg-[#F7F3E9] border border-[#0F1B1B]/12 rounded-xl px-4 py-3 focus-within:border-[#9A7640]">
                        <label
                          htmlFor="booking-checkin"
                          className="flex items-center gap-1.5 text-[10.5px] font-semibold tracking-[0.14em] uppercase text-[#9A7640]"
                        >
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          {t.booking.checkInDate}
                        </label>
                        <input
                          id="booking-checkin"
                          type="date"
                          required
                          min={formatDateOffset(0)}
                          value={checkIn}
                          onChange={(e) => {
                            const next = e.target.value;
                            setCheckIn(next);
                            if (next >= checkOut) {
                              const d = new Date(`${next}T00:00:00`);
                              d.setDate(d.getDate() + 1);
                              setCheckOut(d.toISOString().split('T')[0]);
                            }
                          }}
                          className="mt-1 w-full bg-transparent text-[15px] font-medium text-[#0F1B1B] focus:outline-none tabular-nums [color-scheme:light]"
                        />
                      </div>

                      <div className="bg-[#F7F3E9] border border-[#0F1B1B]/12 rounded-xl px-4 py-3 focus-within:border-[#9A7640]">
                        <label
                          htmlFor="booking-checkout"
                          className="flex items-center gap-1.5 text-[10.5px] font-semibold tracking-[0.14em] uppercase text-[#9A7640]"
                        >
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          {t.booking.checkOutDate}
                        </label>
                        <input
                          id="booking-checkout"
                          type="date"
                          required
                          min={checkIn}
                          value={checkOut}
                          onChange={(e) => setCheckOut(e.target.value)}
                          className="mt-1 w-full bg-transparent text-[15px] font-medium text-[#0F1B1B] focus:outline-none tabular-nums [color-scheme:light]"
                        />
                      </div>
                    </div>

                    {/* Tactile Guest Steppers (Adults & Children) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="flex items-center justify-between gap-3 bg-[#F7F3E9] border border-[#0F1B1B]/12 rounded-xl px-4 py-3">
                        <div>
                          <p className="text-[10.5px] font-semibold tracking-[0.14em] uppercase text-[#78746C]">
                            {t.booking.adultsLabel}
                          </p>
                          <p className="mt-0.5 text-[15px] font-medium text-[#0F1B1B] tabular-nums">
                            {t.contact.adults(adults)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            data-no-scale
                            aria-label="Decrease adults"
                            disabled={adults <= 1}
                            onClick={() => setAdults((a) => Math.max(1, a - 1))}
                            className="inline-flex items-center justify-center h-9 w-9 rounded-full bg-[#0F1B1B]/[0.06] text-[#0F1B1B] disabled:opacity-30 hover:bg-[#0F1B1B]/[0.12]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            data-no-scale
                            aria-label="Increase adults"
                            disabled={adults + children >= activeRoom.maxGuests}
                            onClick={() => setAdults((a) => Math.min(activeRoom.maxGuests - children, a + 1))}
                            className="inline-flex items-center justify-center h-9 w-9 rounded-full bg-[#0F1B1B]/[0.06] text-[#0F1B1B] disabled:opacity-30 hover:bg-[#0F1B1B]/[0.12]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 bg-[#F7F3E9] border border-[#0F1B1B]/12 rounded-xl px-4 py-3">
                        <div>
                          <p className="text-[10.5px] font-semibold tracking-[0.14em] uppercase text-[#78746C]">
                            {t.booking.childrenLabel}
                          </p>
                          <p className="mt-0.5 text-[15px] font-medium text-[#0F1B1B] tabular-nums">
                            {t.contact.children(children)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            data-no-scale
                            aria-label="Decrease children"
                            disabled={children <= 0}
                            onClick={() => setChildren((c) => Math.max(0, c - 1))}
                            className="inline-flex items-center justify-center h-9 w-9 rounded-full bg-[#0F1B1B]/[0.06] text-[#0F1B1B] disabled:opacity-30 hover:bg-[#0F1B1B]/[0.12]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            data-no-scale
                            aria-label="Increase children"
                            disabled={adults + children >= activeRoom.maxGuests}
                            onClick={() => setChildren((c) => Math.min(activeRoom.maxGuests - adults, c + 1))}
                            className="inline-flex items-center justify-center h-9 w-9 rounded-full bg-[#0F1B1B]/[0.06] text-[#0F1B1B] disabled:opacity-30 hover:bg-[#0F1B1B]/[0.12]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Clean Collapsible Optional Enhancements & Promo Code */}
                    <div className="rounded-2xl bg-[#F7F3E9] border border-[#0F1B1B]/[0.09] overflow-hidden">
                      <button
                        type="button"
                        data-no-scale
                        aria-expanded={extrasOpen}
                        onClick={() => setExtrasOpen((o) => !o)}
                        className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start text-[13.5px] font-medium text-[#0F1B1B] hover:bg-[#F7F3E9] transition-colors"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Tag className="h-4 w-4 text-[#9A7640]" aria-hidden="true" />
                          <span>{lx.optionalExtrasToggle}</span>
                          {(selectedAddons.length > 0 || promoCode) && (
                            <span className="px-2 py-0.5 rounded-full bg-[#9A7640]/12 text-[11px] font-semibold text-[#8A6732]">
                              {selectedAddons.length + (promoCode ? 1 : 0)}
                            </span>
                          )}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 text-[#78746C] transition-transform duration-200 ${
                            extrasOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {extrasOpen && (
                        <div className="px-4 pb-4 pt-1 space-y-4 border-t border-[#0F1B1B]/[0.07]">
                          <div className="space-y-2 pt-2">
                            {liveAddons.map((rawAddon) => {
                              const addon = localizeAddon(rawAddon);
                              const checked = selectedAddons.includes(addon.id);
                              return (
                                <label
                                  key={addon.id}
                                  className={`flex items-start justify-between gap-3 p-3 rounded-xl border transition-colors ${
                                    checked
                                      ? 'bg-[#F7F3E9] border-[#9A7640]/50'
                                      : 'bg-[#F7F3E9] border-[#0F1B1B]/[0.08] hover:border-[#0F1B1B]/20'
                                  }`}
                                >
                                  <div className="flex items-start gap-3">
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={() => toggleAddon(addon.id)}
                                      className="mt-1 h-4 w-4 accent-[#0F1B1B]"
                                    />
                                    <div>
                                      <span className="block text-[13.5px] font-medium text-[#0F1B1B]">
                                        {addon.name}
                                      </span>
                                      <span className="block text-xs text-[#6B6760] mt-0.5">
                                        {addon.description}
                                      </span>
                                    </div>
                                  </div>
                                  <span
                                    dir="ltr"
                                    className="text-[13px] font-semibold text-[#9A7640] tabular-nums shrink-0"
                                  >
                                    +{formatMoney(addon.price)}
                                  </span>
                                </label>
                              );
                            })}
                          </div>

                          <div>
                            <label
                              htmlFor="booking-promo"
                              className="block text-[11px] font-semibold tracking-[0.12em] uppercase text-[#78746C] mb-1.5"
                            >
                              {lx.promoLabel}
                            </label>
                            <input
                              id="booking-promo"
                              type="text"
                              dir="ltr"
                              value={promoCode}
                              onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                              placeholder={lx.promoPlaceholder}
                              className="w-full px-3.5 py-2.5 bg-[#F7F3E9] border border-[#0F1B1B]/12 rounded-xl text-sm text-[#0F1B1B] placeholder:text-[#98938B] focus:border-[#9A7640] focus:outline-none uppercase"
                            />
                            {promotions.length > 0 && (
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {promotions.map((p) => (
                                  <button
                                    key={p.id}
                                    type="button"
                                    onClick={() => setPromoCode(p.code)}
                                    className="text-[11px] px-3 py-1 rounded-full bg-[#9A7640]/10 text-[#8A6732] font-medium hover:bg-[#9A7640]/20"
                                  >
                                    {p.code} · {p.discountType === 'percentage' ? `-${p.discountValue}%` : `-${formatMoney(p.discountValue)}`}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="pt-2 lg:hidden">
                      <button
                        type="button"
                        disabled={isUnavailable}
                        onClick={handleContinueToStep2}
                        className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 bg-[#0F1B1B] text-[#F7F3E9] text-sm font-semibold rounded-full hover:bg-[#26262C] disabled:opacity-45 min-h-[50px]"
                      >
                        <span>{lx.continueToDetails}</span>
                        <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#0F1B1B]/[0.08]">
                      <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#9A7640]">
                        {t.booking.guestDetailsTitle}
                      </p>
                      <button
                        type="button"
                        data-no-scale
                        onClick={() => setStep(1)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5B5852] hover:text-[#0F1B1B]"
                      >
                        <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                        <span>{lx.backToStay}</span>
                      </button>
                    </div>

                    <div>
                      <label htmlFor="guest-name" className="block text-xs font-medium text-[#4A4842] mb-1.5">
                        {t.booking.fullName}
                      </label>
                      <input
                        id="guest-name"
                        type="text"
                        required
                        autoFocus
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="Karim Benali"
                        className="w-full px-4 py-3.5 bg-[#F7F3E9] border border-[#0F1B1B]/14 rounded-xl text-[15px] text-[#0F1B1B] placeholder:text-[#A39E96] focus:border-[#9A7640] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="guest-email" className="block text-xs font-medium text-[#4A4842] mb-1.5">
                          {t.booking.emailAddress}
                        </label>
                        <input
                          id="guest-email"
                          type="email"
                          required
                          dir="ltr"
                          value={guestEmail}
                          onChange={(e) => setGuestEmail(e.target.value)}
                          placeholder="guest@example.com"
                          className="w-full px-4 py-3.5 bg-[#F7F3E9] border border-[#0F1B1B]/14 rounded-xl text-[15px] text-[#0F1B1B] placeholder:text-[#A39E96] focus:border-[#9A7640] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="guest-phone" className="block text-xs font-medium text-[#4A4842] mb-1.5">
                          {t.booking.telephone}
                        </label>
                        <input
                          id="guest-phone"
                          type="tel"
                          required
                          dir="ltr"
                          value={guestPhone}
                          onChange={(e) => setGuestPhone(e.target.value)}
                          placeholder="020 35 32 06"
                          className="w-full px-4 py-3.5 bg-[#F7F3E9] border border-[#0F1B1B]/14 rounded-xl text-[15px] text-[#0F1B1B] placeholder:text-[#A39E96] focus:border-[#9A7640] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="guest-requests" className="block text-xs font-medium text-[#4A4842] mb-1.5">
                        {t.booking.requestsLabel}
                      </label>
                      <input
                        id="guest-requests"
                        type="text"
                        value={specialRequests}
                        onChange={(e) => setSpecialRequests(e.target.value)}
                        placeholder={t.booking.requestsPlaceholder}
                        className="w-full px-4 py-3.5 bg-[#F7F3E9] border border-[#0F1B1B]/14 rounded-xl text-[15px] text-[#0F1B1B] placeholder:text-[#A39E96] focus:border-[#9A7640] focus:outline-none"
                      />
                    </div>

                    <p className="text-xs text-[#6B6760] leading-relaxed">
                      {t.booking.policyNote}
                    </p>
                  </div>
                )}
              </div>

              {/* Sticky Visual Summary & Primary Action Column (5 cols) */}
              <div className="lg:col-span-5">
                <div className="sticky top-24 bg-[#F7F3E9] rounded-2xl overflow-hidden border border-[#0F1B1B]/[0.08] shadow-[0_16px_40px_-24px_rgba(15, 27, 27,0.16)]">
                  <div className="relative h-36 bg-[#EAE5DC]">
                    <ResilientImage
                      src={activeRoom.image}
                      alt={activeRoom.name}
                      fallbackTitle={activeRoom.name}
                      loading="eager"
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="p-6 space-y-5">
                    <div>
                      <p className="text-[10.5px] font-semibold tracking-[0.14em] uppercase text-[#9A7640]">
                        {t.booking.staySummary}
                      </p>
                      <h3 className="mt-1 font-serif text-2xl text-[#0F1B1B] font-normal">
                        {activeRoom.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#6B6760]">
                        {activeRoom.beds} · <span dir="ltr">{activeRoom.sizeSqm} m²</span> ·{' '}
                        <span dir="ltr">{checkIn} → {checkOut}</span>
                      </p>
                      {serverQuote && !serverQuote.validationError && (
                        <p
                          className={`mt-2 inline-flex items-center gap-1.5 text-xs font-medium ${
                            serverQuote.availableCount > 0 ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              serverQuote.availableCount > 0 ? 'bg-emerald-600' : 'bg-rose-600'
                            }`}
                          />
                          {serverQuote.availableCount > 0
                            ? lx.unitsAvailable(serverQuote.availableCount)
                            : lx.unavailableDates}
                        </p>
                      )}
                    </div>

                    <div className="pt-4 border-t border-[#0F1B1B]/[0.08] space-y-2.5 text-sm tabular-nums">
                      <div className="flex items-center justify-between gap-3 text-[#4A4842]">
                        <span>{t.contact.nights(Math.max(1, nights))}</span>
                        <span dir="ltr" className="whitespace-nowrap shrink-0 font-medium text-[#0F1B1B]">
                          {formatMoney(pricing.roomSubtotal)}
                        </span>
                      </div>

                      {pricing.discountAmount > 0 && (
                        <div className="flex items-center justify-between gap-3 text-emerald-700 font-medium">
                          <span>Promo ({serverQuote?.appliedPromo?.code})</span>
                          <span dir="ltr" className="whitespace-nowrap shrink-0">
                            -{formatMoney(pricing.discountAmount)}
                          </span>
                        </div>
                      )}

                      {pricing.addonsSubtotal > 0 && (
                        <div className="flex items-center justify-between gap-3 text-[#4A4842]">
                          <span>{t.booking.enhancementsSummary(selectedAddons.length)}</span>
                          <span dir="ltr" className="whitespace-nowrap shrink-0">
                            {formatMoney(pricing.addonsSubtotal)}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-3 text-[#6B6760]">
                        <span>{t.booking.taxesFee}</span>
                        <span dir="ltr" className="whitespace-nowrap shrink-0">
                          {formatMoney(pricing.taxesAndFees)}
                        </span>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#0F1B1B]/[0.08] flex items-baseline justify-between gap-3 tabular-nums">
                      <span className="text-xs font-semibold tracking-[0.12em] uppercase text-[#0F1B1B]">
                        {t.booking.estimatedTotal}
                      </span>
                      <span
                        dir="ltr"
                        className="font-serif text-2xl sm:text-[27px] text-[#0F1B1B] whitespace-nowrap shrink-0"
                      >
                        {formatMoney(pricing.total)}
                      </span>
                    </div>

                    {step === 1 ? (
                      <button
                        type="button"
                        disabled={isUnavailable}
                        onClick={handleContinueToStep2}
                        className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 bg-[#0F1B1B] text-[#F7F3E9] text-[13.5px] font-semibold rounded-full hover:bg-[#26262C] disabled:opacity-45 transition-colors min-h-[50px]"
                      >
                        <span>{lx.continueToDetails}</span>
                        <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={submitting || isUnavailable}
                        className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 bg-[#0F1B1B] text-[#F7F3E9] text-[13.5px] font-semibold rounded-full hover:bg-[#26262C] disabled:opacity-45 transition-colors min-h-[50px]"
                      >
                        {submitting ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            <span>{t.booking.confirmButton}</span>
                            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                          </>
                        )}
                      </button>
                    )}

                    {/* Direct Privileges */}
                    <div className="pt-4 border-t border-[#0F1B1B]/[0.07] space-y-2">
                      <p className="text-[10.5px] font-semibold tracking-[0.14em] uppercase text-[#9A7640] flex items-center gap-1.5">
                        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{lx.privilegesTitle}</span>
                      </p>
                      <ul className="space-y-1.5 text-xs text-[#6B6760]">
                        {lx.privileges.map((priv) => (
                          <li key={priv} className="flex items-center gap-2">
                            <span className="h-1 w-1 rounded-full bg-[#9A7640]" aria-hidden="true" />
                            <span>{priv}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
