import { getDb } from './db.ts';

export function getAlgiersToday(): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Algiers',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(new Date());
}

export function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function diffDays(startStr: string, endStr: string): number {
  const start = new Date(`${startStr}T00:00:00Z`).getTime();
  const end = new Date(`${endStr}T00:00:00Z`).getTime();
  return Math.max(0, Math.round((end - start) / 86400000));
}

export function getHotelSettings(): Record<string, any> {
  const db = getDb();
  const row = db
    .prepare(`SELECT value_json FROM hotel_settings WHERE key = 'general'`)
    .get() as { value_json: string } | undefined;
  if (!row) {
    return {
      hotelName: 'Hotel Dar Diaf',
      currency: 'DZD',
      timezone: 'Africa/Algiers',
      taxRatePercent: 9,
      checkInTime: '15:00',
      checkOutTime: '12:00',
    };
  }
  try {
    return JSON.parse(row.value_json);
  } catch {
    return { currency: 'DZD', taxRatePercent: 9 };
  }
}

export function findAvailableRooms(
  roomTypeId: string | null,
  checkIn: string,
  checkOut: string,
  excludeReservationId?: number
): { id: number; room_number: string; floor: number; room_type_id: string; status: string }[] {
  const db = getDb();

  // Check if room_type has an active block rule overlapping checkIn..checkOut
  if (roomTypeId) {
    const blockedRule = db
      .prepare(
        `SELECT id FROM pricing_rules
         WHERE is_active = 1
           AND rule_type = 'block'
           AND (room_type_id IS NULL OR room_type_id = ?)
           AND start_date < ? AND end_date > ?
         LIMIT 1`
      )
      .get(roomTypeId, checkOut, checkIn);
    if (blockedRule) return [];
  }

  const params: any[] = [];
  let sql = `
    SELECT r.id, r.room_number, r.floor, r.room_type_id, r.status
    FROM rooms r
    WHERE r.is_blocked = 0
      AND r.status NOT IN ('Out of Service', 'Maintenance')
  `;
  if (roomTypeId) {
    sql += ` AND r.room_type_id = ?`;
    params.push(roomTypeId);
  }

  sql += `
    AND r.id NOT IN (
      SELECT res.room_id
      FROM reservations res
      WHERE res.room_id IS NOT NULL
        AND res.status IN ('Pending', 'Confirmed', 'Checked In')
        AND res.check_in < ? AND res.check_out > ?
        ${excludeReservationId ? 'AND res.id != ?' : ''}
    )
    ORDER BY r.room_number ASC
  `;
  params.push(checkOut, checkIn);
  if (excludeReservationId) params.push(excludeReservationId);

  return db.prepare(sql).all(...params) as any[];
}

export function countRemainingInventoryForType(
  roomTypeId: string,
  checkIn: string,
  checkOut: string,
  excludeReservationId?: number
): number {
  const db = getDb();

  // Check active block rules
  const blockedRule = db
    .prepare(
      `SELECT id FROM pricing_rules
       WHERE is_active = 1
         AND rule_type = 'block'
         AND (room_type_id IS NULL OR room_type_id = ?)
         AND start_date < ? AND end_date > ?
       LIMIT 1`
    )
    .get(roomTypeId, checkOut, checkIn);
  if (blockedRule) return 0;

  const totalOperational = (
    db
      .prepare(
        `SELECT COUNT(*) as c FROM rooms
         WHERE room_type_id = ?
           AND is_blocked = 0
           AND status NOT IN ('Out of Service', 'Maintenance')`
      )
      .get(roomTypeId) as { c: number }
  ).c;

  const overlappingCount = (
    db
      .prepare(
        `SELECT COUNT(*) as c FROM reservations
         WHERE room_type_id = ?
           AND status IN ('Pending', 'Confirmed', 'Checked In')
           AND check_in < ? AND check_out > ?
           ${excludeReservationId ? 'AND id != ?' : ''}`
      )
      .get(
        ...(excludeReservationId
          ? [roomTypeId, checkOut, checkIn, excludeReservationId]
          : [roomTypeId, checkOut, checkIn])
      ) as { c: number }
  ).c;

  return Math.max(0, totalOperational - overlappingCount);
}

export interface QuoteResult {
  nights: number;
  roomSubtotal: number;
  addonsSubtotal: number;
  discountAmount: number;
  taxRatePercent: number;
  taxAmount: number;
  totalAmount: number;
  appliedPromo: { code: string; title: string; discountAmount: number } | null;
  availableCount: number;
  validationError?: string;
}

export function calculateStayQuote(params: {
  roomTypeId: string;
  checkIn: string;
  checkOut: string;
  addonCodes?: string[];
  promoCode?: string;
  excludeReservationId?: number;
}): QuoteResult {
  const db = getDb();
  const settings = getHotelSettings();
  const taxRatePercent = Number(settings.taxRatePercent ?? 9);

  const rt = db
    .prepare(`SELECT * FROM room_types WHERE id = ? AND is_active = 1`)
    .get(params.roomTypeId) as any;

  const nights = diffDays(params.checkIn, params.checkOut);
  if (!rt) {
    return {
      nights,
      roomSubtotal: 0,
      addonsSubtotal: 0,
      discountAmount: 0,
      taxRatePercent,
      taxAmount: 0,
      totalAmount: 0,
      appliedPromo: null,
      availableCount: 0,
      validationError: 'Selected room type is not available',
    };
  }

  if (nights < 1) {
    return {
      nights: 0,
      roomSubtotal: 0,
      addonsSubtotal: 0,
      discountAmount: 0,
      taxRatePercent,
      taxAmount: 0,
      totalAmount: 0,
      appliedPromo: null,
      availableCount: 0,
      validationError: 'Check-out date must be after check-in date',
    };
  }

  if (nights < rt.min_stay) {
    return {
      nights,
      roomSubtotal: 0,
      addonsSubtotal: 0,
      discountAmount: 0,
      taxRatePercent,
      taxAmount: 0,
      totalAmount: 0,
      appliedPromo: null,
      availableCount: 0,
      validationError: `Minimum stay for ${rt.name} is ${rt.min_stay} night(s)`,
    };
  }

  if (nights > rt.max_stay) {
    return {
      nights,
      roomSubtotal: 0,
      addonsSubtotal: 0,
      discountAmount: 0,
      taxRatePercent,
      taxAmount: 0,
      totalAmount: 0,
      appliedPromo: null,
      availableCount: 0,
      validationError: `Maximum stay for ${rt.name} is ${rt.max_stay} night(s)`,
    };
  }

  const activeRules = db
    .prepare(
      `SELECT * FROM pricing_rules
       WHERE is_active = 1
         AND rule_type != 'block'
         AND (room_type_id IS NULL OR room_type_id = ?)
         AND start_date <= ? AND end_date >= ?`
    )
    .all(rt.id, params.checkOut, params.checkIn) as any[];

  // Compute night-by-night rate (Algeria weekend: Friday=5, Saturday=6)
  let roomSubtotal = 0;
  for (let i = 0; i < nights; i++) {
    const nightDate = addDays(params.checkIn, i);
    const dayOfWeek = new Date(`${nightDate}T00:00:00Z`).getUTCDay();
    const isWeekend = dayOfWeek === 5 || dayOfWeek === 6;

    let nightlyRate =
      isWeekend && rt.weekend_price ? Number(rt.weekend_price) : Number(rt.base_price);

    for (const rule of activeRules) {
      if (nightDate >= rule.start_date && nightDate <= rule.end_date) {
        if (rule.price_override && Number(rule.price_override) > 0) {
          nightlyRate = Number(rule.price_override);
        } else if (rule.discount_percent && Number(rule.discount_percent) > 0) {
          nightlyRate = Math.round(nightlyRate * (1 - Number(rule.discount_percent) / 100));
        }
      }
    }
    roomSubtotal += nightlyRate;
  }

  // Add-ons from hotel_services
  const addonCodes = params.addonCodes ?? [];
  let addonsSubtotal = 0;
  if (addonCodes.length > 0) {
    const enabledServices = db
      .prepare(`SELECT code, price, billing FROM hotel_services WHERE is_enabled = 1 AND is_offered = 1`)
      .all() as { code: string; price: number; billing: string }[];

    // Map legacy public addon ids to service codes too
    const aliasMap: Record<string, string> = {
      chauffeur: 'airport_transfer',
      celebration: 'celebration_setup',
      'thirty30-dinner': 'restaurant',
      'late-checkout': 'late_checkout',
    };

    for (const rawId of addonCodes) {
      const mapped = aliasMap[rawId] ?? rawId;
      const svc = enabledServices.find((s) => s.code === mapped || s.code === rawId);
      if (svc) {
        addonsSubtotal += svc.billing === 'per_night' ? svc.price * nights : svc.price;
      }
    }
  }

  // Promo code discount
  let discountAmount = 0;
  let appliedPromo: { code: string; title: string; discountAmount: number } | null = null;
  const trimmedPromo = (params.promoCode || '').trim();
  if (trimmedPromo) {
    const today = getAlgiersToday();
    const promo = db
      .prepare(
        `SELECT * FROM promotions
         WHERE is_active = 1
           AND UPPER(code) = UPPER(?)
           AND start_date <= ? AND end_date >= ?`
      )
      .get(trimmedPromo, today, today) as any;

    if (promo) {
      let applicable: string[] = [];
      try {
        applicable = JSON.parse(promo.applicable_room_types_json || '[]');
      } catch {
        applicable = [];
      }
      if (applicable.length === 0 || applicable.includes(rt.id)) {
        if (promo.discount_type === 'percentage') {
          discountAmount = Math.round((roomSubtotal * Number(promo.discount_value)) / 100);
        } else {
          discountAmount = Math.min(roomSubtotal, Number(promo.discount_value));
        }
        appliedPromo = { code: promo.code, title: promo.title, discountAmount };
      }
    }
  }

  const taxableBase = Math.max(0, roomSubtotal - discountAmount + addonsSubtotal);
  const taxAmount = Math.round((taxableBase * taxRatePercent) / 100);
  const totalAmount = taxableBase + taxAmount;
  const availableCount = countRemainingInventoryForType(
    rt.id,
    params.checkIn,
    params.checkOut,
    params.excludeReservationId
  );

  return {
    nights,
    roomSubtotal,
    addonsSubtotal,
    discountAmount,
    taxRatePercent,
    taxAmount,
    totalAmount,
    appliedPromo,
    availableCount,
  };
}

export function recalculateReservationFinancials(reservationId: number): void {
  const db = getDb();
  const res = db
    .prepare(
      `SELECT id, room_subtotal, addons_subtotal, discount_amount, tax_amount FROM reservations WHERE id = ?`
    )
    .get(reservationId) as
    | {
        id: number;
        room_subtotal: number;
        addons_subtotal: number;
        discount_amount: number;
        tax_amount: number;
      }
    | undefined;
  if (!res) return;

  const extraCharges = (
    db
      .prepare(`SELECT COALESCE(SUM(amount), 0) as total FROM reservation_charges WHERE reservation_id = ?`)
      .get(reservationId) as { total: number }
  ).total;

  const paidRow = db
    .prepare(
      `SELECT
        COALESCE(SUM(CASE WHEN type IN ('Payment', 'Deposit', 'Restaurant', 'Service') AND status = 'Completed' THEN amount ELSE 0 END), 0) as received,
        COALESCE(SUM(CASE WHEN type = 'Refund' AND status = 'Completed' THEN amount ELSE 0 END), 0) as refunded
       FROM payments WHERE reservation_id = ?`
    )
    .get(reservationId) as { received: number; refunded: number };

  const totalAmount =
    Number(res.room_subtotal) -
    Number(res.discount_amount) +
    Number(res.addons_subtotal) +
    Number(res.tax_amount) +
    Number(extraCharges);

  const netPaid = Math.max(0, Number(paidRow.received) - Number(paidRow.refunded));

  let paymentStatus: 'Unpaid' | 'Partial' | 'Paid' | 'Refunded' = 'Unpaid';
  if (paidRow.refunded > 0 && netPaid === 0) {
    paymentStatus = 'Refunded';
  } else if (netPaid >= totalAmount && totalAmount > 0) {
    paymentStatus = 'Paid';
  } else if (netPaid > 0) {
    paymentStatus = 'Partial';
  }

  db.prepare(
    `UPDATE reservations
     SET extra_charges = ?, total_amount = ?, paid_amount = ?, payment_status = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(extraCharges, totalAmount, netPaid, paymentStatus, reservationId);
}

export function generateReservationReference(): string {
  const db = getDb();
  for (let i = 0; i < 10; i++) {
    const ref = `KL-${Math.floor(100000 + Math.random() * 900000)}`;
    const exists = db.prepare(`SELECT id FROM reservations WHERE reference = ?`).get(ref);
    if (!exists) return ref;
  }
  return `KL-${Date.now().toString().slice(-6)}`;
}
