import { Router } from 'express';
import { getDb } from '../db.ts';
import { authenticateRequest, createNotification, logActivity } from '../auth.ts';
import {
  calculateStayQuote,
  getAlgiersToday,
  getHotelSettings,
} from '../helpers.ts';
import { submitBookingRequest, verifyAndGetBookingStatus } from '../bookingService.ts';

export const publicRouter = Router();

publicRouter.get('/bootstrap', (req, res) => {
  const db = getDb();
  const isPreviewRequested = req.query.preview === 'cms';
  const adminUser = isPreviewRequested ? authenticateRequest(req) : null;
  const useDraft = Boolean(isPreviewRequested && adminUser);

  const settings = getHotelSettings();
  const today = getAlgiersToday();

  const roomTypes = db
    .prepare(
      `SELECT rt.*,
        (SELECT COUNT(*) FROM rooms r WHERE r.room_type_id = rt.id AND r.is_blocked = 0 AND r.status NOT IN ('Out of Service', 'Maintenance')) as operational_rooms,
        (SELECT COUNT(*) FROM rooms r WHERE r.room_type_id = rt.id AND r.is_blocked = 0 AND r.status = 'Available') as available_now
       FROM room_types rt
       WHERE rt.is_active = 1
       ORDER BY rt.sort_order ASC, rt.base_price ASC`
    )
    .all()
    .map((rt: any) => ({
      id: rt.id,
      name: rt.name,
      categoryLabel: rt.category_label,
      category: rt.category,
      pricePerNight: Number(rt.base_price),
      weekendPrice: rt.weekend_price ? Number(rt.weekend_price) : null,
      minStay: Number(rt.min_stay || 1),
      maxStay: Number(rt.max_stay || 30),
      shortDescription: rt.short_description,
      fullDescription: rt.full_description,
      maxGuests: Number(rt.max_guests),
      beds: rt.beds,
      sizeSqm: Number(rt.size_sqm),
      highlights: JSON.parse(rt.highlights_json || '[]'),
      amenities: JSON.parse(rt.amenities_json || '[]'),
      image: rt.image,
      gallery: JSON.parse(rt.gallery_json || '[]'),
      featured: Boolean(rt.featured),
      viewType: rt.view_type,
      operationalRooms: Number(rt.operational_rooms || 0),
      availableNow: Number(rt.available_now || 0),
    }));

  const gallery = db
    .prepare(
      `SELECT id, src, title, category, object_position as objectPosition
       FROM gallery_items
       WHERE is_visible = 1
       ORDER BY sort_order ASC, created_at DESC`
    )
    .all();

  const addonServices = db
    .prepare(
      `SELECT code as id, name, description, price, billing
       FROM hotel_services
       WHERE is_offered = 1 AND is_enabled = 1 AND price > 0
       ORDER BY id ASC`
    )
    .all();

  const promotions = settings?.websiteIntegration?.showPromotionsOnWebsite === false
    ? []
    : db
        .prepare(
          `SELECT id, title, code, description, image, discount_type as discountType,
                  discount_value as discountValue, start_date as startDate, end_date as endDate,
                  applicable_room_types_json as applicableRoomTypesJson
           FROM promotions
           WHERE is_active = 1 AND show_on_website = 1
             AND start_date <= ? AND end_date >= ?
           ORDER BY created_at DESC`
        )
        .all(today, today)
        .map((p: any) => ({
          ...p,
          applicableRoomTypes: JSON.parse(p.applicableRoomTypesJson || '[]'),
        }));

  // Only real published featured testimonials (zero fake reviews!)
  const testimonials = settings?.websiteIntegration?.showTestimonialsOnWebsite === false
    ? []
    : db
        .prepare(
          `SELECT id, guest_name as guestName, rating, title, comment, reply, created_at as createdAt
           FROM reviews
           WHERE status = 'Published' AND is_featured_testimonial = 1
           ORDER BY created_at DESC
           LIMIT 6`
        )
        .all();

  const cmsRows = db.prepare(`SELECT section_key, draft_json, published_json FROM cms_content`).all() as {
    section_key: string;
    draft_json: string;
    published_json: string;
  }[];
  const cms: Record<string, any> = {};
  for (const row of cmsRows) {
    try {
      cms[row.section_key] = JSON.parse(useDraft ? row.draft_json : row.published_json);
    } catch {
      cms[row.section_key] = {};
    }
  }

  res.json({
    previewMode: useDraft,
    settings: {
      hotelName: settings.hotelName,
      fullName: settings.fullName,
      logoUrl: settings.logoUrl,
      currency: settings.currency || 'DZD',
      timezone: settings.timezone || 'Africa/Algiers',
      taxRatePercent: Number(settings.taxRatePercent ?? 9),
      checkInTime: settings.checkInTime || '14:00',
      checkOutTime: settings.checkOutTime || '12:00',
      onlineBookingEnabled: settings?.websiteIntegration?.onlineBookingEnabled !== false,
      reservationPolicy: settings.reservationPolicy || '',
      cancellationPolicy: settings.cancellationPolicy || '',
    },
    rooms: roomTypes,
    gallery,
    addons: addonServices,
    promotions,
    testimonials,
    cms,
  });
});

publicRouter.post('/quote', (req, res) => {
  const { roomId, checkIn, checkOut, addons, promoCode } = req.body ?? {};
  if (!roomId || !checkIn || !checkOut) {
    res.status(400).json({ error: 'roomId, checkIn, and checkOut are required' });
    return;
  }
  const quote = calculateStayQuote({
    roomTypeId: String(roomId),
    checkIn: String(checkIn),
    checkOut: String(checkOut),
    addonCodes: Array.isArray(addons) ? addons.map(String) : [],
    promoCode: promoCode ? String(promoCode) : '',
  });
  res.json(quote);
});

publicRouter.post('/reservations', (req, res) => {
  const result = submitBookingRequest({
    ...(req.body ?? {}),
    source: 'Website',
    ip: req.ip,
  });

  if (!result.ok || !result.reservation) {
    res.status(result.httpStatus).json({ error: result.error });
    return;
  }

  res.status(201).json(result.reservation);
});

publicRouter.post('/reservations/status', (req, res) => {
  const { reference, verificationContact } = req.body ?? {};
  const result = verifyAndGetBookingStatus({
    reference: String(reference || ''),
    verificationContact: String(verificationContact || ''),
  });
  if (!result.ok || !result.booking) {
    res.status(404).json({ error: result.error });
    return;
  }
  res.json({ ok: true, booking: result.booking });
});

publicRouter.post('/reservations/:reference/cancel', (req, res) => {
  const db = getDb();
  const ref = String(req.params.reference || '').trim();
  const row = db
    .prepare(
      `SELECT r.id, r.reference, r.status, g.full_name as guest_name
       FROM reservations r
       JOIN guests g ON g.id = r.guest_id
       WHERE r.reference = ?`
    )
    .get(ref) as { id: number; reference: string; status: string; guest_name: string } | undefined;

  if (!row) {
    res.status(404).json({ error: 'Reservation not found' });
    return;
  }
  if (row.status === 'Checked In' || row.status === 'Checked Out') {
    res.status(400).json({ error: 'Cannot cancel an active or completed stay online. Please contact reception.' });
    return;
  }

  db.prepare(`UPDATE reservations SET status = 'Cancelled', updated_at = datetime('now') WHERE id = ?`).run(row.id);

  createNotification({
    type: 'cancellation',
    severity: 'warning',
    title: `Booking Cancelled · ${row.reference}`,
    message: `${row.guest_name} cancelled reservation ${row.reference} from the website.`,
    linkModule: 'reservations',
  });

  logActivity({
    user: null,
    action: 'WEBSITE_RESERVATION_CANCELLED',
    entityType: 'reservation',
    entityId: row.id,
    details: `${row.reference} cancelled online`,
    ip: req.ip,
  });

  res.json({ ok: true, reference: row.reference, status: 'Cancelled' });
});

publicRouter.post('/inquiries', (req, res) => {
  const db = getDb();
  const { fullName, email, subject = '', message } = req.body ?? {};
  const cleanName = String(fullName || '').trim();
  const cleanEmail = String(email || '').trim();
  const cleanMsg = String(message || '').trim();

  if (!cleanName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanMsg.length < 10) {
    res.status(400).json({ error: 'Please complete all required inquiry fields.' });
    return;
  }

  const info = db
    .prepare(`INSERT INTO inquiries (full_name, email, subject, message) VALUES (?, ?, ?, ?)`)
    .run(cleanName, cleanEmail, String(subject || '').trim(), cleanMsg);

  createNotification({
    type: 'inquiry',
    severity: 'info',
    title: `New Concierge Inquiry`,
    message: `${cleanName}: ${String(subject || cleanMsg).slice(0, 80)}`,
    linkModule: 'notifications',
  });

  logActivity({
    user: null,
    action: 'WEBSITE_INQUIRY_SUBMITTED',
    entityType: 'inquiry',
    entityId: String(info.lastInsertRowid),
    details: `From ${cleanName} (${cleanEmail})`,
    ip: req.ip,
  });

  res.status(201).json({ ok: true, id: Number(info.lastInsertRowid) });
});

publicRouter.post('/reviews', (req, res) => {
  const db = getDb();
  const { guestName, guestEmail = '', reservationReference = '', rating, title = '', comment } = req.body ?? {};
  const cleanName = String(guestName || '').trim();
  const cleanComment = String(comment || '').trim();
  const numRating = Number(rating);

  if (!cleanName || cleanComment.length < 10 || !(numRating >= 1 && numRating <= 5)) {
    res.status(400).json({ error: 'Name, rating (1-5), and comment (min 10 chars) are required.' });
    return;
  }

  const info = db
    .prepare(
      `INSERT INTO reviews (guest_name, guest_email, reservation_reference, rating, title, comment, status)
       VALUES (?, ?, ?, ?, ?, ?, 'Pending')`
    )
    .run(
      cleanName,
      String(guestEmail || '').trim(),
      String(reservationReference || '').trim(),
      Math.round(numRating),
      String(title || '').trim(),
      cleanComment
    );

  createNotification({
    type: 'review',
    severity: 'info',
    title: `New Guest Review (${Math.round(numRating)}★)`,
    message: `${cleanName} submitted feedback awaiting review.`,
    linkModule: 'reviews',
  });

  res.status(201).json({ ok: true, id: Number(info.lastInsertRowid) });
});
