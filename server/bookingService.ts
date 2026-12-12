import { getDb } from './db.ts';
import { createNotification, logActivity } from './auth.ts';
import {
  calculateStayQuote,
  findAvailableRooms,
  generateReservationReference,
  getAlgiersToday,
  getHotelSettings,
} from './helpers.ts';

export interface BookingRequestInput {
  roomId: string;
  checkIn: string;
  checkOut: string;
  adults?: number;
  children?: number;
  addons?: string[];
  promoCode?: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  specialRequests?: string;
  source?: 'Website' | 'Hotel Dar Diaf AI';
  forcePendingApproval?: boolean;
  ip?: string;
}

export interface BookingRequestResult {
  ok: boolean;
  httpStatus: number;
  error?: string;
  reservation?: {
    id: number;
    reference: string;
    roomId: string;
    roomName: string;
    categoryLabel: string;
    checkIn: string;
    checkOut: string;
    nights: number;
    adults: number;
    children: number;
    addons: string[];
    guestName: string;
    guestEmail: string;
    guestPhone: string;
    specialRequests: string;
    roomSubtotal: number;
    addonsSubtotal: number;
    discountAmount: number;
    taxAmount: number;
    totalAmount: number;
    currency: string;
    status: string;
    paymentStatus: string;
    requiresAdminApproval: boolean;
    createdAt: string;
  };
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizePhoneDigits(phone: string): string {
  return String(phone || '').replace(/\D+/g, '');
}

export function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/**
 * Single authoritative booking-request submission path shared by the website booking form
 * and Hotel Dar Diaf AI. Enforces date rules, occupancy rules, live inventory checks,
 * quote calculation, guest CRM upsert, and administrative approval workflow.
 */
export function submitBookingRequest(input: BookingRequestInput): BookingRequestResult {
  const db = getDb();
  const settings = getHotelSettings();

  if (settings?.websiteIntegration?.onlineBookingEnabled === false) {
    return {
      ok: false,
      httpStatus: 403,
      error: 'Online booking is temporarily paused. Please contact hotel reception.',
    };
  }

  const roomId = String(input.roomId || '').trim();
  const checkIn = String(input.checkIn || '').trim();
  const checkOut = String(input.checkOut || '').trim();
  const adults = Math.floor(Number(input.adults ?? 2));
  const children = Math.floor(Number(input.children ?? 0));
  const cleanName = String(input.guestName || '').trim().slice(0, 120);
  const cleanEmail = String(input.guestEmail || '').trim().toLowerCase().slice(0, 160);
  const cleanPhone = String(input.guestPhone || '').trim().slice(0, 40);
  const cleanRequests = String(input.specialRequests || '').trim().slice(0, 600);
  const addons = Array.isArray(input.addons) ? input.addons.map((a) => String(a).trim()).filter(Boolean) : [];
  const promoCode = String(input.promoCode || '').trim().slice(0, 40);

  if (!roomId || !isValidIsoDate(checkIn) || !isValidIsoDate(checkOut)) {
    return {
      ok: false,
      httpStatus: 400,
      error: 'Valid residence and stay dates (YYYY-MM-DD) are required.',
    };
  }

  const today = getAlgiersToday();
  if (checkIn < today) {
    return {
      ok: false,
      httpStatus: 400,
      error: `Check-in date cannot be in the past (today in Algiers is ${today}).`,
    };
  }
  if (checkOut <= checkIn) {
    return {
      ok: false,
      httpStatus: 400,
      error: 'Check-out date must be after the check-in date.',
    };
  }
  if (!Number.isFinite(adults) || adults < 1 || !Number.isFinite(children) || children < 0) {
    return {
      ok: false,
      httpStatus: 400,
      error: 'At least 1 adult is required and guest counts must be valid.',
    };
  }
  if (!cleanName || cleanName.length < 2 || !EMAIL_RE.test(cleanEmail) || normalizePhoneDigits(cleanPhone).length < 7) {
    return {
      ok: false,
      httpStatus: 400,
      error: 'Valid guest full name, email address, and telephone number are required.',
    };
  }

  const roomType = db
    .prepare(`SELECT * FROM room_types WHERE id = ? AND is_active = 1`)
    .get(roomId) as any;

  if (!roomType) {
    return {
      ok: false,
      httpStatus: 404,
      error: 'Selected residence not found or currently inactive.',
    };
  }

  if (adults + children > Number(roomType.max_guests)) {
    return {
      ok: false,
      httpStatus: 400,
      error: `${roomType.name} accommodates up to ${roomType.max_guests} guests total.`,
    };
  }

  const quote = calculateStayQuote({
    roomTypeId: roomType.id,
    checkIn,
    checkOut,
    addonCodes: addons,
    promoCode,
  });

  if (quote.validationError) {
    return {
      ok: false,
      httpStatus: 400,
      error: quote.validationError,
    };
  }

  if (quote.availableCount <= 0) {
    return {
      ok: false,
      httpStatus: 409,
      error: `No ${roomType.name} units are available from ${checkIn} to ${checkOut}. Please adjust your dates or choose another residence.`,
    };
  }

  // Upsert guest in CRM without creating duplicates
  let guest = db
    .prepare(`SELECT id FROM guests WHERE LOWER(email) = ? OR (phone = ? AND phone != '') LIMIT 1`)
    .get(cleanEmail, cleanPhone) as { id: number } | undefined;

  if (!guest) {
    const info = db
      .prepare(
        `INSERT INTO guests (full_name, email, phone, special_requests)
         VALUES (?, ?, ?, ?)`
      )
      .run(cleanName, cleanEmail, cleanPhone, cleanRequests);
    guest = { id: Number(info.lastInsertRowid) };
  } else {
    db.prepare(
      `UPDATE guests SET full_name = ?, email = ?, phone = ?, updated_at = datetime('now') WHERE id = ?`
    ).run(cleanName, cleanEmail, cleanPhone, guest.id);
  }

  const freeRooms = findAvailableRooms(roomType.id, checkIn, checkOut);
  const assignedRoomId = freeRooms.length > 0 ? freeRooms[0].id : null;

  const reference = generateReservationReference();
  const source = input.source ?? 'Website';

  // AI booking requests ALWAYS enter Pending administrative approval; website requests respect hotel config
  const initialStatus = input.forcePendingApproval
    ? 'Pending'
    : settings?.websiteIntegration?.autoConfirmWebsiteBookings
    ? 'Confirmed'
    : 'Pending';

  const insertInfo = db
    .prepare(
      `INSERT INTO reservations (
        reference, guest_id, room_type_id, room_id, check_in, check_out, nights,
        adults, children, addons_json, promo_code, discount_amount,
        room_subtotal, addons_subtotal, tax_amount, extra_charges,
        total_amount, paid_amount, payment_status, status, source, special_requests
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, 0, 'Unpaid', ?, ?, ?)`
    )
    .run(
      reference,
      guest.id,
      roomType.id,
      assignedRoomId,
      checkIn,
      checkOut,
      quote.nights,
      adults,
      children,
      JSON.stringify(addons),
      quote.appliedPromo?.code ?? '',
      quote.discountAmount,
      quote.roomSubtotal,
      quote.addonsSubtotal,
      quote.taxAmount,
      quote.totalAmount,
      initialStatus,
      source,
      cleanRequests
    );

  const isAi = source === 'Hotel Dar Diaf AI';
  createNotification({
    type: 'reservation',
    severity: 'info',
    title: isAi
      ? `New AI Booking Request · ${reference} (Pending)`
      : `New Website Booking · ${reference}`,
    message: `${cleanName} requested ${roomType.name} (${checkIn} → ${checkOut}) — awaiting review.`,
    linkModule: 'reservations',
  });

  logActivity({
    user: null,
    action: isAi ? 'AI_BOOKING_REQUEST_CREATED' : 'WEBSITE_RESERVATION_CREATED',
    entityType: 'reservation',
    entityId: String(insertInfo.lastInsertRowid),
    details: `${reference} by ${cleanName} for ${roomType.name} (${checkIn} to ${checkOut}) [${initialStatus}]`,
    ip: input.ip,
  });

  return {
    ok: true,
    httpStatus: 201,
    reservation: {
      id: Number(insertInfo.lastInsertRowid),
      reference,
      roomId: roomType.id,
      roomName: roomType.name,
      categoryLabel: roomType.category_label,
      checkIn,
      checkOut,
      nights: quote.nights,
      adults,
      children,
      addons,
      guestName: cleanName,
      guestEmail: cleanEmail,
      guestPhone: cleanPhone,
      specialRequests: cleanRequests,
      roomSubtotal: quote.roomSubtotal,
      addonsSubtotal: quote.addonsSubtotal,
      discountAmount: quote.discountAmount,
      taxAmount: quote.taxAmount,
      totalAmount: quote.totalAmount,
      currency: settings.currency || 'DZD',
      status: initialStatus,
      paymentStatus: 'Unpaid',
      requiresAdminApproval: initialStatus === 'Pending',
      createdAt: new Date().toISOString(),
    },
  };
}

export interface VerifiedBookingStatusResult {
  ok: boolean;
  error?: string;
  booking?: {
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
    updatedAt: string;
  };
}

/**
 * Securely looks up a reservation status ONLY after verifying BOTH the reservation reference
 * AND matching guest email OR telephone number (prevents disclosing another guest's booking).
 */
export function verifyAndGetBookingStatus(params: {
  reference: string;
  verificationContact: string;
}): VerifiedBookingStatusResult {
  const db = getDb();
  const settings = getHotelSettings();
  const ref = String(params.reference || '').trim().toUpperCase();
  const contact = String(params.verificationContact || '').trim();

  if (!/^KL-[A-Z0-9]{4,12}$/i.test(ref)) {
    return {
      ok: false,
      error: 'Please provide a valid booking reference (format KL-XXXXXX).',
    };
  }
  if (!contact || contact.length < 5) {
    return {
      ok: false,
      error: 'For your privacy, please also provide the email address or phone number used for this booking.',
    };
  }

  const row = db
    .prepare(
      `SELECT r.reference, r.status, r.check_in, r.check_out, r.nights, r.adults, r.children,
              r.total_amount, r.updated_at,
              g.full_name as guest_name, g.email as guest_email, g.phone as guest_phone,
              rt.name as room_name, rt.category_label
       FROM reservations r
       JOIN guests g ON g.id = r.guest_id
       JOIN room_types rt ON rt.id = r.room_type_id
       WHERE UPPER(r.reference) = ?
       LIMIT 1`
    )
    .get(ref) as any;

  if (!row) {
    return {
      ok: false,
      error: 'No matching booking request was found for that reference and contact information.',
    };
  }

  const contactLower = contact.toLowerCase();
  const storedEmail = String(row.guest_email || '').trim().toLowerCase();
  const contactDigits = normalizePhoneDigits(contact);
  const storedDigits = normalizePhoneDigits(row.guest_phone || '');

  const emailMatches = Boolean(storedEmail && contactLower === storedEmail);
  const phoneMatches = Boolean(
    contactDigits.length >= 6 &&
      storedDigits.length >= 6 &&
      (storedDigits === contactDigits ||
        storedDigits.endsWith(contactDigits.slice(-8)) ||
        contactDigits.endsWith(storedDigits.slice(-8)))
  );

  if (!emailMatches && !phoneMatches) {
    // Deliberately generic error to prevent reference enumeration
    return {
      ok: false,
      error: 'No matching booking request was found for that reference and contact information.',
    };
  }

  const rawStatus = String(row.status || 'Pending');
  let normalizedStatus: NonNullable<VerifiedBookingStatusResult['booking']>['normalizedStatus'] = 'other';
  if (rawStatus === 'Pending') normalizedStatus = 'pending';
  else if (rawStatus === 'Confirmed') normalizedStatus = 'confirmed';
  else if (rawStatus === 'Rejected') normalizedStatus = 'rejected';
  else if (rawStatus === 'Cancelled' || rawStatus === 'No Show') normalizedStatus = 'cancelled';
  else if (rawStatus === 'Checked In') normalizedStatus = 'checked_in';
  else if (rawStatus === 'Checked Out') normalizedStatus = 'checked_out';

  const firstName = String(row.guest_name || '').trim().split(/\s+/)[0] || 'Guest';

  return {
    ok: true,
    booking: {
      reference: row.reference,
      status: rawStatus,
      normalizedStatus,
      roomName: row.room_name,
      categoryLabel: row.category_label,
      checkIn: row.check_in,
      checkOut: row.check_out,
      nights: Number(row.nights),
      adults: Number(row.adults),
      children: Number(row.children),
      totalAmount: Number(row.total_amount),
      currency: settings.currency || 'DZD',
      guestFirstName: firstName,
      updatedAt: row.updated_at,
    },
  };
}

export function submitReceptionHandover(params: {
  fullName: string;
  email: string;
  phone?: string;
  subject?: string;
  summary: string;
  ip?: string;
}): { ok: boolean; inquiryId?: number; error?: string } {
  const db = getDb();
  const cleanName = String(params.fullName || '').trim().slice(0, 120);
  const cleanEmail = String(params.email || '').trim().toLowerCase().slice(0, 160);
  const cleanPhone = String(params.phone || '').trim().slice(0, 40);
  const cleanSubject = String(params.subject || 'Concierge Assistance Request').trim().slice(0, 140);
  const cleanSummary = String(params.summary || '').trim().slice(0, 2000);

  if (!cleanName || !EMAIL_RE.test(cleanEmail) || cleanSummary.length < 10) {
    return {
      ok: false,
      error: 'Please provide your name, a valid email address, and a brief note so our reception team can assist you.',
    };
  }

  const composedMessage = cleanPhone
    ? `[Phone: ${cleanPhone}]\n\n${cleanSummary}`
    : cleanSummary;

  const info = db
    .prepare(`INSERT INTO inquiries (full_name, email, subject, message) VALUES (?, ?, ?, ?)`)
    .run(cleanName, cleanEmail, `[Hotel Dar Diaf AI] ${cleanSubject}`, composedMessage);

  const inquiryId = Number(info.lastInsertRowid);

  createNotification({
    type: 'inquiry',
    severity: 'info',
    title: `AI Concierge Handover · #${inquiryId}`,
    message: `${cleanName}: ${cleanSubject.slice(0, 80)}`,
    linkModule: 'notifications',
  });

  logActivity({
    user: null,
    action: 'AI_CONCIERGE_HANDOVER',
    entityType: 'inquiry',
    entityId: String(inquiryId),
    details: `Handover from ${cleanName} (${cleanEmail})`,
    ip: params.ip,
  });

  return { ok: true, inquiryId };
}
