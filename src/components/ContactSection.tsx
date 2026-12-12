import { useState, useEffect, FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  MapPin,
  Phone,
  UtensilsCrossed,
  Mail,
  CheckCircle2,
  Calendar,
  Trash2,
  ExternalLink,
  ChevronDown,
  MessageSquarePlus,
  Star,
  X,
} from 'lucide-react';
import { HOTEL_INFO, NEARBY_LANDMARKS, Reservation } from '../data/hotelData';
import { HotelLocationMap } from './HotelLocationMap';
import { ScrollReveal, LUXURY_EASE } from './ScrollReveal';
import { useLanguage } from '../i18n/LanguageContext';
import { usePublicSite } from '../context/PublicSiteContext';
import { LUXURY_COPY } from '../i18n/luxuryCopy';

interface ContactSectionProps {
  prefilledSubject?: string;
  reservations: Reservation[];
  onCancelReservation: (reference: string) => void;
}

export function ContactSection({
  prefilledSubject = '',
  reservations,
  onCancelReservation,
}: ContactSectionProps) {
  const { t, language } = useLanguage();
  const lx = LUXURY_COPY[language].concierge;
  const { formatMoney, cms, testimonials } = usePublicSite();

  const cmsContact = cms?.contact;
  const receptionPhone = cmsContact?.receptionPhone || HOTEL_INFO.receptionPhone;
  const restaurantPhone = cmsContact?.restaurantPhone || HOTEL_INFO.restaurantPhone;
  const hotelEmail = cmsContact?.email || HOTEL_INFO.email;
  const faqs: { id?: string; question: string; answer: string }[] = Array.isArray(cms?.faqs)
    ? cms.faqs.filter((f: any) => f?.question && f?.answer)
    : [];

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState(prefilledSubject);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const [reviewOpen, setReviewOpen] = useState(false);
  const [revName, setRevName] = useState('');
  const [revEmail, setRevEmail] = useState('');
  const [revRef, setRevRef] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');
  const [revError, setRevError] = useState('');
  const [revSubmitted, setRevSubmitted] = useState(false);

  useEffect(() => {
    if (prefilledSubject) {
      setSubject(prefilledSubject);
      setSubmitted(false);
    }
  }, [prefilledSubject]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!fullName.trim()) {
      setError(t.contact.errName);
      return;
    }
    if (!emailRegex.test(trimmedEmail)) {
      setError(t.contact.errEmail);
      return;
    }
    if (message.trim().length < 10) {
      setError(t.contact.errMessage);
      return;
    }

    setError('');
    try {
      await fetch('/api/public/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: trimmedEmail,
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
    } catch {
      // Allow graceful confirmation if offline
    }
    setSubmitted(true);
  };

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || revComment.trim().length < 10) {
      setRevError(lx.reviewError);
      return;
    }
    setRevError('');
    try {
      const res = await fetch('/api/public/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestName: revName.trim(),
          guestEmail: revEmail.trim(),
          reservationReference: revRef.trim(),
          rating: revRating,
          title: revTitle.trim(),
          comment: revComment.trim(),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setRevError(data?.error || lx.reviewError);
        return;
      }
      setRevSubmitted(true);
    } catch {
      setRevError(lx.reviewError);
    }
  };

  return (
    <section
      id="contact"
      className="bg-[#0F1B1B] text-[#F7F3E9] py-14 sm:py-24 lg:py-32 scroll-mt-16 sm:scroll-mt-20 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Session Reservations Summary (only if guest made a booking this session) */}
        {reservations.length > 0 && (
          <div className="mb-16 kl-card-dark border border-[#D2B484]/30 rounded-3xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/[0.08]">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#D2B484]">
                  {t.contact.confirmedEyebrow}
                </p>
                <h3 className="mt-1 font-serif text-2xl text-[#F7F3E9] font-normal">
                  {t.contact.upcomingTitle}
                </h3>
              </div>
              <span className="text-xs text-[#A1A1AA] tabular-nums">
                {t.contact.activeBookings(reservations.length)}
              </span>
            </div>

            <div className="mt-5 divide-y divide-white/[0.08]">
              {reservations.map((res) => (
                <div
                  key={res.reference}
                  className="py-5 first:pt-1 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="font-serif text-xl text-[#F7F3E9]">
                        {res.roomName}
                      </span>
                      <span
                        dir="ltr"
                        className="text-xs font-mono text-[#D2B484] tabular-nums"
                      >
                        {t.contact.refLabel} {res.reference}
                      </span>
                    </div>
                    <p className="text-sm text-[#A1A1AA] flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-[#D2B484]" aria-hidden="true" />
                        <span dir="ltr">{res.checkIn}</span> {t.contact.to}{' '}
                        <span dir="ltr">{res.checkOut}</span> ({t.contact.nights(res.nights)})
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {t.contact.adults(res.adults)}
                        {res.children > 0 ? `, ${t.contact.children(res.children)}` : ''}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{res.guestName}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-5 shrink-0">
                    <div className="text-start md:text-end">
                      <p dir="ltr" className="font-serif text-xl text-[#D2B484] tabular-nums">
                        {formatMoney(res.totalAmount)}
                      </p>
                      <p className="text-[11px] text-[#8E8C86]">
                        {t.contact.taxesIncluded}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onCancelReservation(res.reference)}
                      aria-label={`${t.contact.cancel} ${res.reference}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs text-[#A1A1AA] hover:text-rose-400 bg-white/[0.05] rounded-full transition-colors min-h-[38px]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.contact.cancel}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Interactive Location Map First (Immediate Spatial Clarity) */}
        <ScrollReveal direction="up" distance={36} scale={0.975}>
          <HotelLocationMap />
        </ScrollReveal>

        {/* Surroundings & Nearby Landmarks — Forêt de Bouchaoui & West Algiers */}
        <div className="mt-10 sm:mt-14 rounded-2xl sm:rounded-3xl bg-[#0A1313]/90 border border-[#D2B484]/20 p-5 sm:p-8 lg:p-10 shadow-[0_24px_60px_-34px_rgba(0,0,0,0.75)]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/[0.08]">
            <ScrollReveal direction="left" distance={40}>
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#D2B484]">
                <img
                  src="/assets/media/dar-diaf-crest.png"
                  alt=""
                  aria-hidden="true"
                  className="h-4 w-4 object-contain"
                />
                <span>
                  {language === 'fr'
                    ? 'Cadre & Environs · Bouchaoui 3'
                    : language === 'ar'
                      ? 'المحيط والمعالم القريبة · بوشاوي 3'
                      : 'Surroundings & Nearby · Bouchaoui 3'}
                </span>
              </div>
              <h3 className="mt-2 font-serif text-xl sm:text-3xl text-[#F7F3E9] font-normal">
                {language === 'fr'
                  ? 'À Deux Pas de la Forêt de Bouchaoui & de l’Ouest Algérois'
                  : language === 'ar'
                    ? 'على مقربة من غابة بوشاوي ومعالم غرب الجزائر'
                    : 'Steps from Forêt de Bouchaoui & Western Algiers'}
              </h3>
            </ScrollReveal>
            <ScrollReveal direction="right" distance={40} delay={0.08} className="max-w-md">
              <p className="text-xs sm:text-sm text-[#A9A69F]">
                {language === 'fr'
                  ? 'Un emplacement privilégié alliant nature, plages, shopping et culture à quelques minutes de l’Hotel Dar Diaf.'
                  : language === 'ar'
                    ? 'موقع استراتيجي يجمع بين الطبيعة والشواطئ والتسوق والثقافة على بُعد دقائق من فندق دار الضياف.'
                    : 'A privileged location uniting nature, Mediterranean beaches, shopping, and culture minutes from Hotel Dar Diaf.'}
              </p>
            </ScrollReveal>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
            {NEARBY_LANDMARKS.map((landmark, idx) => (
              <ScrollReveal
                key={landmark.id}
                direction="right"
                distance={36}
                delay={idx * 0.065}
                className="group rounded-2xl bg-[#0F1B1B]/75 border border-white/[0.08] hover:border-[#D2B484]/45 p-4 sm:p-5 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 text-[#D2B484]">
                    <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="text-[11px] font-semibold tracking-[0.14em] uppercase tabular-nums">
                      {landmark.distance} · {landmark.driveTime}
                    </span>
                  </div>
                </div>
                <h4 className="mt-2.5 font-serif text-lg text-[#F7F3E9] group-hover:text-[#D2B484] transition-colors">
                  {landmark.names[language]}
                </h4>
                <p className="mt-1.5 text-xs sm:text-[13px] text-[#B4B1A9] leading-relaxed">
                  {landmark.descriptions[language]}
                </p>
              </ScrollReveal>
            ))}
          </div>
        </div>

        {/* Two-Column Direct Concierge & Inquiry Grid */}
        <div
          id="concierge-desk"
          className="mt-14 sm:mt-24 scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start"
        >
          <ScrollReveal direction="left" distance={46} className="lg:col-span-5 space-y-8">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#D2B484]">
                {lx.chapter}
              </p>
              <h2 className="mt-3 font-serif text-[2rem] sm:text-[2.6rem] text-[#F7F3E9] font-normal leading-[1.1] tracking-[-0.02em]">
                {t.contact.title}
              </h2>
              <p className="mt-4 text-[15px] text-[#A9A69F] leading-relaxed">
                {t.contact.subtitle}
              </p>
            </div>

            <div className="space-y-6 pt-6 border-t border-white/[0.08]">
              <div className="flex items-start gap-3.5">
                <MapPin className="h-4 w-4 text-[#D2B484] mt-1 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#8E8C86]">
                    {t.contact.addressLabel}
                  </p>
                  <p className="mt-1 text-[15px] text-[#E6E3DC]">{t.brand.address}</p>
                  <a
                    href={HOTEL_INFO.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#D2B484] hover:text-[#E0C79C] transition-colors"
                  >
                    <span>{t.contact.openInMaps}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="flex items-start gap-3.5">
                  <Phone className="h-4 w-4 text-[#D2B484] mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#8E8C86]">
                      {t.contact.receptionLabel}
                    </p>
                    <a
                      href={`tel:${receptionPhone.replace(/\s+/g, '')}`}
                      dir="ltr"
                      className="mt-1 inline-block text-[15px] font-medium text-[#F7F3E9] hover:text-[#D2B484] transition-colors tabular-nums"
                    >
                      {receptionPhone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <UtensilsCrossed className="h-4 w-4 text-[#D2B484] mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#8E8C86]">
                      {t.contact.restaurantLabel}
                    </p>
                    <a
                      href={`tel:${restaurantPhone.replace(/\s+/g, '')}`}
                      dir="ltr"
                      className="mt-1 inline-block text-[15px] font-medium text-[#F7F3E9] hover:text-[#D2B484] transition-colors tabular-nums"
                    >
                      {restaurantPhone}
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail className="h-4 w-4 text-[#D2B484] mt-1 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#8E8C86]">
                    {t.contact.emailLabel}
                  </p>
                  <a
                    href={`mailto:${hotelEmail}`}
                    dir="ltr"
                    className="mt-1 inline-block text-[15px] text-[#E6E3DC] hover:text-[#D2B484] transition-colors"
                  >
                    {hotelEmail}
                  </a>
                </div>
              </div>
            </div>

            <div className="pt-5 border-t border-white/[0.08] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#B8B6B0]">
              <a
                href={HOTEL_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[#D2B484] transition-colors py-1"
              >
                <span>
                  {t.footer.instagram} (<span dir="ltr">{HOTEL_INFO.instagramHandle}</span>)
                </span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={HOTEL_INFO.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[#D2B484] transition-colors py-1"
              >
                <span>{t.footer.facebook}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </ScrollReveal>

          <ScrollReveal
            direction="right"
            distance={46}
            delay={0.08}
            className="lg:col-span-7 rounded-2xl sm:rounded-3xl bg-[#0A1313] border border-white/[0.08] p-5 sm:p-10"
          >
            {submitted ? (
              <div className="py-10 text-center space-y-4">
                <div className="mx-auto inline-flex items-center justify-center h-12 w-12 rounded-full bg-[#D2B484]/15 text-[#D2B484]">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="font-serif text-2xl text-[#F7F3E9] font-normal">
                  {t.contact.messageReceivedTitle}
                </h3>
                <p className="mx-auto max-w-md text-sm text-[#A1A1AA] leading-relaxed">
                  {t.contact.messageReceivedBody(fullName, email)}
                </p>
                <div className="pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setFullName('');
                      setEmail('');
                      setSubject('');
                      setMessage('');
                    }}
                    className="px-6 py-3 bg-white/10 text-xs font-semibold text-[#F7F3E9] rounded-full hover:bg-white/15 transition-colors"
                  >
                    {t.contact.sendAnother}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="pb-2">
                  <h3 className="font-serif text-2xl sm:text-[26px] text-[#F7F3E9] font-normal">
                    {t.contact.formTitle}
                  </h3>
                  <p className="mt-1 text-sm text-[#98958E]">{t.contact.formSubtitle}</p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="px-4 py-3 text-sm text-rose-200 bg-rose-950/50 border border-rose-500/30 rounded-xl"
                  >
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-[#B8B6B0] mb-1.5"
                    >
                      {t.contact.fullName}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Karim Benali"
                      className="w-full px-4 py-3.5 bg-[#070E0E] border border-white/[0.1] rounded-xl text-[15px] text-[#F7F3E9] placeholder:text-[#5F5D58] focus:border-[#D2B484] focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-[#B8B6B0] mb-1.5"
                    >
                      {t.contact.emailAddress}
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      dir="ltr"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-4 py-3.5 bg-[#070E0E] border border-white/[0.1] rounded-xl text-[15px] text-[#F7F3E9] placeholder:text-[#5F5D58] focus:border-[#D2B484] focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-medium text-[#B8B6B0] mb-1.5"
                  >
                    {t.contact.subject}
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder={t.contact.subjectPlaceholder}
                    className="w-full px-4 py-3.5 bg-[#070E0E] border border-white/[0.1] rounded-xl text-[15px] text-[#F7F3E9] placeholder:text-[#5F5D58] focus:border-[#D2B484] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-[#B8B6B0] mb-1.5"
                  >
                    {t.contact.message}
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t.contact.messagePlaceholder}
                    className="w-full px-4 py-3.5 bg-[#070E0E] border border-white/[0.1] rounded-xl text-[15px] text-[#F7F3E9] placeholder:text-[#5F5D58] focus:border-[#D2B484] focus:outline-none transition-colors resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-8 py-3.5 bg-[#D2B484] text-[#0F1B1B] text-[13px] font-semibold rounded-full hover:bg-[#E0C79C] transition-colors min-h-[48px]"
                >
                  {t.contact.sendMessage}
                </button>
              </form>
            )}
          </ScrollReveal>
        </div>

        {/* Calm Guest Essentials & FAQs Below Concierge */}
        {faqs.length > 0 && (
          <div className="mt-16 sm:mt-24 pt-12 sm:pt-16 border-t border-white/[0.08]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <ScrollReveal direction="left" distance={40} className="lg:col-span-4 space-y-3">
                <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#D2B484]">
                  {lx.faqEyebrow}
                </p>
                <h3 className="font-serif text-3xl text-[#F7F3E9] font-normal leading-tight">
                  {lx.faqTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setRevSubmitted(false);
                    setRevError('');
                    setReviewOpen(true);
                  }}
                  className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 bg-white/[0.06] text-xs font-medium text-[#F7F3E9] rounded-full hover:bg-white/[0.12] transition-colors"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5 text-[#D2B484]" aria-hidden="true" />
                  <span>{lx.shareImpressionBtn}</span>
                </button>
              </ScrollReveal>

              <ScrollReveal
                direction="right"
                distance={40}
                delay={0.08}
                className="lg:col-span-8 divide-y divide-white/[0.08] border-y border-white/[0.08]"
              >
                {faqs.map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={faq.id || idx} className="py-4">
                      <button
                        type="button"
                        data-no-scale
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        className="w-full flex items-center justify-between gap-4 text-start py-1.5 text-[17px] font-serif text-[#F7F3E9] hover:text-[#D2B484] transition-colors"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`h-4 w-4 text-[#D2B484] shrink-0 transition-transform duration-300 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.32, ease: LUXURY_EASE }}
                            className="overflow-hidden"
                          >
                            <p className="mt-2.5 pe-8 text-[14.5px] text-[#A9A69F] leading-relaxed">
                              {faq.answer}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </ScrollReveal>
            </div>

            {testimonials.length > 0 && (
              <div className="mt-16 pt-14 border-t border-white/[0.06]">
                <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#D2B484]">
                  {lx.testimonialsEyebrow}
                </p>
                <h3 className="mt-2 font-serif text-2xl sm:text-3xl text-[#F7F3E9] font-normal">
                  {lx.testimonialsTitle}
                </h3>
                <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                  {testimonials.map((rev) => (
                    <article
                      key={rev.id}
                      className="p-6 rounded-2xl bg-[#0A1313] border border-white/[0.08] flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2.5">
                        <p className="text-[#D2B484] text-sm tracking-widest">
                          {'★'.repeat(rev.rating)}
                        </p>
                        {rev.title && (
                          <h4 className="font-serif text-xl text-[#F7F3E9] font-normal">
                            {rev.title}
                          </h4>
                        )}
                        <p className="text-sm text-[#C9C7C1] leading-relaxed">{rev.comment}</p>
                      </div>
                      <p className="text-xs text-[#8E8C86] pt-3 border-t border-white/[0.07]">
                        — {rev.guestName}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Authentic Guest Feedback Modal */}
      {reviewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="guest-review-title"
          onClick={() => setReviewOpen(false)}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[#0F1B1B]/80 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90svh] overflow-y-auto bg-[#0A1313] border border-white/12 rounded-t-3xl sm:rounded-3xl p-5 sm:p-8 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/[0.08]">
              <div>
                <h3 id="guest-review-title" className="font-serif text-2xl text-[#F7F3E9] font-normal">
                  {lx.reviewModalTitle}
                </h3>
                <p className="mt-1 text-xs text-[#98958E]">{lx.reviewModalSubtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setReviewOpen(false)}
                aria-label={t.rooms.close}
                className="h-9 w-9 inline-flex items-center justify-center rounded-full bg-white/[0.08] text-[#F7F3E9] hover:bg-white/[0.15]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {revSubmitted ? (
              <div className="py-8 text-center space-y-3">
                <CheckCircle2 className="h-10 w-10 text-[#D2B484] mx-auto" aria-hidden="true" />
                <h4 className="font-serif text-xl text-[#F7F3E9]">{lx.reviewSuccessTitle}</h4>
                <p className="text-sm text-[#A1A1AA]">{lx.reviewSuccessBody}</p>
                <button
                  type="button"
                  onClick={() => setReviewOpen(false)}
                  className="mt-3 px-6 py-2.5 bg-[#D2B484] text-[#0F1B1B] text-xs font-semibold rounded-full"
                >
                  {t.rooms.close}
                </button>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="mt-5 space-y-4">
                {revError && (
                  <div className="px-3.5 py-2.5 rounded-xl bg-rose-950/50 border border-rose-500/35 text-xs text-rose-200">
                    {revError}
                  </div>
                )}

                <div>
                  <span className="block text-xs text-[#B8B6B0] mb-2">
                    {lx.reviewRating}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRevRating(star)}
                        aria-label={`${star} stars`}
                        className="p-1"
                      >
                        <Star
                          className={`h-6 w-6 transition-colors ${
                            star <= revRating
                              ? 'fill-[#D2B484] text-[#D2B484]'
                              : 'text-[#55534E]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="rev-name" className="block text-xs text-[#B8B6B0] mb-1">
                      {lx.reviewName} *
                    </label>
                    <input
                      id="rev-name"
                      required
                      value={revName}
                      onChange={(e) => setRevName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#070E0E] border border-white/12 rounded-xl text-sm text-[#F7F3E9] focus:border-[#D2B484] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="rev-ref" className="block text-xs text-[#B8B6B0] mb-1">
                      {lx.reviewRef}
                    </label>
                    <input
                      id="rev-ref"
                      dir="ltr"
                      value={revRef}
                      onChange={(e) => setRevRef(e.target.value)}
                      placeholder="KL-..."
                      className="w-full px-3.5 py-2.5 bg-[#070E0E] border border-white/12 rounded-xl text-sm text-[#F7F3E9] focus:border-[#D2B484] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="rev-email" className="block text-xs text-[#B8B6B0] mb-1">
                    {lx.reviewEmail}
                  </label>
                  <input
                    id="rev-email"
                    type="email"
                    dir="ltr"
                    value={revEmail}
                    onChange={(e) => setRevEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#070E0E] border border-white/12 rounded-xl text-sm text-[#F7F3E9] focus:border-[#D2B484] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="rev-title" className="block text-xs text-[#B8B6B0] mb-1">
                    {lx.reviewTitle}
                  </label>
                  <input
                    id="rev-title"
                    value={revTitle}
                    onChange={(e) => setRevTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#070E0E] border border-white/12 rounded-xl text-sm text-[#F7F3E9] focus:border-[#D2B484] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="rev-comment" className="block text-xs text-[#B8B6B0] mb-1">
                    {lx.reviewComment} *
                  </label>
                  <textarea
                    id="rev-comment"
                    required
                    rows={3}
                    value={revComment}
                    onChange={(e) => setRevComment(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#070E0E] border border-white/12 rounded-xl text-sm text-[#F7F3E9] focus:border-[#D2B484] focus:outline-none resize-none"
                  />
                </div>

                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setReviewOpen(false)}
                    className="px-5 py-2.5 bg-white/[0.08] text-xs font-medium text-[#F7F3E9] rounded-full"
                  >
                    {t.rooms.close}
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#D2B484] text-[#0F1B1B] text-xs font-semibold rounded-full hover:bg-[#E0C79C]"
                  >
                    {lx.reviewSubmit}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
