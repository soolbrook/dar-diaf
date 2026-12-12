import { useEffect, useMemo, useState } from 'react';
import {
  X,
  Users,
  BedDouble,
  Maximize2,
  Eye,
  Check,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Room } from '../data/hotelData';
import { ResilientImage } from './ResilientImage';
import { useLanguage } from '../i18n/LanguageContext';
import { usePublicSite } from '../context/PublicSiteContext';
import { LUXURY_COPY } from '../i18n/luxuryCopy';

interface RoomDetailModalProps {
  room: Room | null;
  onClose: () => void;
  onBookRoom: (room: Room) => void;
}

const SUITE_INTERIOR_SET: Record<string, string[]> = {
  'deluxe-garden-view': [
    '/assets/media/dardiaf-single-1.jpg?v=hd',
    '/assets/media/dardiaf-single-2.jpg?v=hd',
    '/assets/media/dardiaf-single-3.jpg?v=hd',
    '/assets/media/dardiaf-single-4.jpg?v=hd',
  ],
  'courtyard-premier-king': [
    '/assets/media/dardiaf-double-1.jpg',
    '/assets/media/dardiaf-double-2.jpg',
    '/assets/media/dardiaf-double-3.jpg',
    '/assets/media/dardiaf-double-4.jpg',
  ],
};

export function RoomDetailModal({
  room: rawRoom,
  onClose,
  onBookRoom,
}: RoomDetailModalProps) {
  const { t, language, localizeRoom } = useLanguage();
  const lx = LUXURY_COPY[language].rooms;
  const { formatMoney } = usePublicSite();
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  const photos = useMemo(() => {
    if (!rawRoom) return [];
    const mapped = SUITE_INTERIOR_SET[rawRoom.id] ?? [rawRoom.image];
    return Array.from(new Set([rawRoom.image, ...mapped]));
  }, [rawRoom]);

  useEffect(() => {
    setActivePhotoIdx(0);
  }, [rawRoom]);

  useEffect(() => {
    if (!rawRoom) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setActivePhotoIdx((i) => (i + 1) % photos.length);
      if (e.key === 'ArrowLeft') setActivePhotoIdx((i) => (i - 1 + photos.length) % photos.length);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [rawRoom, onClose, photos.length]);

  if (!rawRoom) return null;

  const room = localizeRoom(rawRoom);
  const activeSrc = photos[activePhotoIdx] ?? room.image;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="room-detail-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6 bg-[#0F1B1B]/75 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        style={{ colorScheme: 'light' }}
        className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-[#F7F3E9] text-[#0F1B1B] rounded-t-3xl sm:rounded-3xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Pill */}
        <button
          type="button"
          onClick={onClose}
          aria-label={t.rooms.close}
          className="absolute top-4 end-4 z-20 inline-flex items-center justify-center h-10 w-10 rounded-full bg-[#0F1B1B]/75 backdrop-blur-md text-[#F7F3E9] hover:bg-[#0F1B1B] transition-colors"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Primary Photo Stage with Arrows */}
        <div className="relative aspect-[16/10] w-full bg-[#0F1B1B] overflow-hidden">
          <ResilientImage
            src={activeSrc}
            alt={room.name}
            fallbackTitle={room.name}
            loading="eager"
            className="h-full w-full object-cover"
          />
          <span className="absolute top-4 start-4 px-3.5 py-1.5 bg-[#0F1B1B]/75 backdrop-blur-md text-[11px] font-medium text-[#F7F3E9] rounded-full">
            {room.categoryLabel}
          </span>

          {photos.length > 1 && (
            <>
              <button
                type="button"
                data-no-scale
                onClick={() => setActivePhotoIdx((i) => (i - 1 + photos.length) % photos.length)}
                aria-label={t.gallery.prevPhoto}
                className="absolute start-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center h-10 w-10 rounded-full bg-[#0F1B1B]/65 backdrop-blur-md text-[#F7F3E9] hover:bg-[#0F1B1B] transition-colors"
              >
                <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
              </button>
              <button
                type="button"
                data-no-scale
                onClick={() => setActivePhotoIdx((i) => (i + 1) % photos.length)}
                aria-label={t.gallery.nextPhoto}
                className="absolute end-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center h-10 w-10 rounded-full bg-[#0F1B1B]/65 backdrop-blur-md text-[#F7F3E9] hover:bg-[#0F1B1B] transition-colors"
              >
                <ChevronRight className="h-5 w-5 rtl:rotate-180" />
              </button>
              <span
                dir="ltr"
                className="absolute bottom-3.5 end-4 px-3 py-1 rounded-full bg-[#0F1B1B]/70 backdrop-blur-md text-[11px] font-medium text-[#F7F3E9] tabular-nums"
              >
                {activePhotoIdx + 1} / {photos.length}
              </span>
            </>
          )}
        </div>

        {/* Multi-Perspective Interior Thumbnail Strip */}
        {photos.length > 1 && (
          <div className="px-6 sm:px-8 pt-4 flex items-center justify-between gap-3 flex-wrap">
            <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#78746C]">
              {lx.photoViewsLabel}
            </span>
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {photos.map((src, idx) => (
                <button
                  key={src}
                  type="button"
                  data-no-scale
                  onClick={() => setActivePhotoIdx(idx)}
                  aria-label={`${room.name} view ${idx + 1}`}
                  className={`h-12 w-16 shrink-0 rounded-xl overflow-hidden border-2 transition-all ${
                    activePhotoIdx === idx
                      ? 'border-[#0F1B1B] opacity-100'
                      : 'border-transparent opacity-55 hover:opacity-100'
                  }`}
                >
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Details Content */}
        <div className="p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#9A7640]">
                {room.viewType}
              </p>
              <h2
                id="room-detail-title"
                className="mt-1 font-serif text-3xl text-[#0F1B1B] font-normal tracking-[-0.02em]"
              >
                {room.name}
              </h2>
            </div>
            <div className="sm:text-end shrink-0 tabular-nums">
              <p dir="ltr" className="font-serif text-3xl text-[#0F1B1B] leading-none">
                {formatMoney(room.pricePerNight)}
              </p>
              <p className="mt-1 text-xs text-[#78746C]">
                / {t.rooms.perNight}
              </p>
            </div>
          </div>

          <p className="mt-5 text-[15px] leading-[1.72] text-[#52504A]">
            {room.fullDescription}
          </p>

          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 py-5 border-y border-[#0F1B1B]/[0.09] text-[13px] text-[#3F3D38] tabular-nums">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#9A7640]" aria-hidden="true" />
              <span>{t.rooms.upToGuests(room.maxGuests)}</span>
            </div>
            <div className="flex items-center gap-2">
              <BedDouble className="h-4 w-4 text-[#9A7640]" aria-hidden="true" />
              <span>{room.beds}</span>
            </div>
            <div className="flex items-center gap-2">
              <Maximize2 className="h-4 w-4 text-[#9A7640]" aria-hidden="true" />
              <span dir="ltr">{room.sizeSqm} m²</span>
            </div>
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-[#9A7640]" aria-hidden="true" />
              <span>{room.viewType}</span>
            </div>
          </div>

          <div className="mt-6">
            <h3 className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#9A7640]">
              {t.rooms.residenceInclusions}
            </h3>
            <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {room.amenities.map((amenity) => (
                <li
                  key={amenity}
                  className="flex items-start gap-2.5 text-[14px] text-[#4A4842]"
                >
                  <Check
                    className="h-4 w-4 text-[#9A7640] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{amenity}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Sticky Bottom Action Bar */}
          <div className="mt-8 pt-6 border-t border-[#0F1B1B]/[0.09] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs text-[#6B6760]">
              {t.rooms.freeCancellation}
            </p>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                data-no-scale
                onClick={onClose}
                className="flex-1 sm:flex-none px-5 py-3 bg-[#0F1B1B]/[0.06] text-[13px] font-medium text-[#0F1B1B] rounded-full hover:bg-[#0F1B1B]/[0.12] transition-colors min-h-[46px]"
              >
                {t.rooms.close}
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBookRoom(rawRoom);
                }}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-7 py-3 bg-[#0F1B1B] text-[#F7F3E9] text-[13px] font-semibold rounded-full hover:bg-[#26262C] transition-colors min-h-[46px]"
              >
                <span>{t.rooms.bookThisRoom}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
