import { Router } from 'express';
import { getDb } from '../db.ts';
import {
  authenticateRequest,
  createNotification,
  createSession,
  destroySession,
  hasPermission,
  logActivity,
  requireAuth,
  requirePermission,
  verifyPassword,
} from '../auth.ts';
import {
  addDays,
  calculateStayQuote,
  diffDays,
  findAvailableRooms,
  generateReservationReference,
  getAlgiersToday,
  getHotelSettings,
  recalculateReservationFinancials,
} from '../helpers.ts';

export const operationsRouter = Router();

// ==================== AUTH ====================
operationsRouter.post('/auth/login', (req, res) => {
  const db = getDb();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  const user = db
    .prepare(`SELECT * FROM users WHERE LOWER(email) = ?`)
    .get(email) as any;

  if (!user || !verifyPassword(password, user.password_hash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }
  if (!user.is_active) {
    res.status(403).json({ error: 'This staff account has been deactivated.' });
    return;
  }

  createSession(user.id, req, res);
  const authed = authenticateRequest({
    ...req,
    headers: {
      ...req.headers,
    },
  } as any);

  // Build safe user payload directly
  let perms: string[] = [];
  try {
    perms = JSON.parse(user.permissions_json || '[]');
  } catch {
    perms = [];
  }

  logActivity({
    user: {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      permissions: perms as any,
      is_active: user.is_active,
      avatar_url: user.avatar_url,
      last_login_at: new Date().toISOString(),
    },
    action: 'ADMIN_LOGIN',
    entityType: 'user',
    entityId: user.id,
    details: `Signed in as ${user.role}`,
    ip: req.ip,
  });

  res.json({
    user: authed ?? {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      permissions: perms,
      is_active: user.is_active,
      avatar_url: user.avatar_url,
    },
  });
});

operationsRouter.post('/auth/logout', (req, res) => {
  const user = authenticateRequest(req);
  if (user) {
    logActivity({
      user,
      action: 'ADMIN_LOGOUT',
      entityType: 'user',
      entityId: user.id,
      ip: req.ip,
    });
  }
  destroySession(req, res);
  res.json({ ok: true });
});

operationsRouter.get('/auth/me', (req, res) => {
  const user = authenticateRequest(req);
  if (!user) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }
  res.json({ user });
});

// ==================== DASHBOARD OVERVIEW ====================
operationsRouter.get('/dashboard', requirePermission('dashboard.view'), (req, res) => {
  const db = getDb();
  const today = getAlgiersToday();
  const startDate = String(req.query.startDate || addDays(today, -29));
  const endDate = String(req.query.endDate || today);
  const weekStart = addDays(today, -6);
  const monthStart = `${today.slice(0, 7)}-01`;

  const roomStats = db
    .prepare(
      `SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status = 'Available' AND is_blocked = 0 THEN 1 ELSE 0 END) as available,
        SUM(CASE WHEN status = 'Occupied' THEN 1 ELSE 0 END) as occupied,
        SUM(CASE WHEN status = 'Cleaning' OR housekeeping_status IN ('Dirty', 'In Progress') THEN 1 ELSE 0 END) as cleaning,
        SUM(CASE WHEN status IN ('Maintenance', 'Out of Service') OR is_blocked = 1 THEN 1 ELSE 0 END) as maintenance
       FROM rooms`
    )
    .get() as any;

  const totalRooms = Number(roomStats?.total || 0);
  const occupiedRooms = Number(roomStats?.occupied || 0);
  const occupancyRate = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 1000) / 10 : 0;

  const reservationStats = db
    .prepare(
      `SELECT
        COUNT(*) as total_in_range,
        SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as pending_count,
        SUM(CASE WHEN check_in = ? AND status IN ('Pending', 'Confirmed', 'Checked In') THEN 1 ELSE 0 END) as arrivals_today,
        SUM(CASE WHEN check_out = ? AND status IN ('Checked In', 'Checked Out') THEN 1 ELSE 0 END) as departures_today
       FROM reservations
       WHERE date(created_at) BETWEEN ? AND ? OR check_in BETWEEN ? AND ?`
    )
    .get(today, today, startDate, endDate, startDate, endDate) as any;

  const totalReservationsAll = (
    db.prepare(`SELECT COUNT(*) as c FROM reservations WHERE check_in BETWEEN ? AND ? OR date(created_at) BETWEEN ? AND ?`).get(startDate, endDate, startDate, endDate) as { c: number }
  ).c;

  // Real revenue calculated strictly from Completed Payments minus Refunds
  const revenueQuery = (from: string, to: string) => {
    const row = db
      .prepare(
        `SELECT
          COALESCE(SUM(CASE WHEN type IN ('Payment', 'Deposit', 'Restaurant', 'Service') AND status = 'Completed' THEN amount ELSE 0 END), 0) -
          COALESCE(SUM(CASE WHEN type = 'Refund' AND status = 'Completed' THEN amount ELSE 0 END), 0) as net_revenue
         FROM payments
         WHERE date(created_at) BETWEEN ? AND ?`
      )
      .get(from, to) as { net_revenue: number };
    return Math.max(0, Number(row?.net_revenue || 0));
  };

  const totalRevenueRange = revenueQuery(startDate, endDate);
  const revenueToday = revenueQuery(today, today);
  const revenueWeek = revenueQuery(weekStart, today);
  const revenueMonth = revenueQuery(monthStart, today);

  // ADR & RevPAR over date range from non-cancelled stays overlapping the range
  const rangeDays = Math.max(1, diffDays(startDate, endDate) + 1);
  const stayMetrics = db
    .prepare(
      `SELECT
        COALESCE(SUM(nights), 0) as room_nights,
        COALESCE(SUM(room_subtotal - discount_amount), 0) as room_revenue
       FROM reservations
       WHERE status IN ('Confirmed', 'Checked In', 'Checked Out')
         AND check_in <= ? AND check_out >= ?`
    )
    .get(endDate, startDate) as { room_nights: number; room_revenue: number };

  const adr =
    stayMetrics.room_nights > 0
      ? Math.round(stayMetrics.room_revenue / stayMetrics.room_nights)
      : 0;
  const revpar =
    totalRooms > 0 ? Math.round(stayMetrics.room_revenue / (totalRooms * rangeDays)) : 0;

  // Time series for Revenue & Occupancy chart (up to 14 points cleanly spanning startDate..endDate)
  const totalSpan = Math.max(1, diffDays(startDate, endDate) + 1);
  const step = Math.max(1, Math.ceil(totalSpan / 14));
  const series: { date: string; revenue: number; occupancy: number; bookings: number }[] = [];

  for (let i = 0; i < totalSpan; i += step) {
    const bucketStart = addDays(startDate, i);
    const bucketEnd = addDays(startDate, Math.min(totalSpan - 1, i + step - 1));
    const rev = revenueQuery(bucketStart, bucketEnd);
    const activeOnDate = (
      db
        .prepare(
          `SELECT COUNT(*) as c FROM reservations
           WHERE status IN ('Confirmed', 'Checked In', 'Checked Out')
             AND check_in <= ? AND check_out > ?`
        )
        .get(bucketEnd, bucketStart) as { c: number }
    ).c;
    const occ = totalRooms > 0 ? Math.min(100, Math.round((activeOnDate / totalRooms) * 100)) : 0;
    series.push({
      date: bucketStart,
      revenue: rev,
      occupancy: occ,
      bookings: activeOnDate,
    });
  }

  const recentReservations = db
    .prepare(
      `SELECT r.id, r.reference, r.check_in, r.check_out, r.nights, r.total_amount, r.paid_amount,
              r.payment_status, r.status, r.source, r.created_at,
              g.full_name as guest_name, g.phone as guest_phone,
              rt.name as room_type_name, rm.room_number
       FROM reservations r
       JOIN guests g ON g.id = r.guest_id
       JOIN room_types rt ON rt.id = r.room_type_id
       LEFT JOIN rooms rm ON rm.id = r.room_id
       ORDER BY r.created_at DESC
       LIMIT 6`
    )
    .all();

  const upcomingCheckIns = db
    .prepare(
      `SELECT r.id, r.reference, r.check_in, r.check_out, r.status, r.payment_status, r.total_amount, r.paid_amount,
              g.full_name as guest_name, g.phone as guest_phone, g.vip_tier,
              rt.name as room_type_name, rm.room_number
       FROM reservations r
       JOIN guests g ON g.id = r.guest_id
       JOIN room_types rt ON rt.id = r.room_type_id
       LEFT JOIN rooms rm ON rm.id = r.room_id
       WHERE r.check_in >= ? AND r.status IN ('Pending', 'Confirmed')
       ORDER BY r.check_in ASC
       LIMIT 6`
    )
    .all(today);

  const recentActivities = db
    .prepare(
      `SELECT id, user_name, user_role, action, entity_type, entity_id, details, created_at
       FROM activity_logs
       ORDER BY created_at DESC
       LIMIT 8`
    )
    .all();

  const pendingTasks = db
    .prepare(
      `SELECT t.id, t.task_type, t.priority, t.status, t.notes, t.created_at,
              rm.room_number, u.full_name as assigned_name
       FROM housekeeping_tasks t
       JOIN rooms rm ON rm.id = t.room_id
       LEFT JOIN users u ON u.id = t.assigned_to
       WHERE t.status IN ('Pending', 'In Progress')
       ORDER BY CASE t.priority WHEN 'Urgent' THEN 1 WHEN 'High' THEN 2 WHEN 'Normal' THEN 3 ELSE 4 END, t.created_at ASC
       LIMIT 6`
    )
    .all();

  const unreadAlerts = db
    .prepare(
      `SELECT id, type, severity, title, message, link_module, created_at
       FROM notifications
       WHERE is_read = 0
       ORDER BY created_at DESC
       LIMIT 6`
    )
    .all();

  const pendingPaymentsCount = (
    db
      .prepare(
        `SELECT COUNT(*) as c FROM reservations
         WHERE status IN ('Confirmed', 'Checked In') AND payment_status IN ('Unpaid', 'Partial')`
      )
      .get() as { c: number }
  ).c;

  res.json({
    dateRange: { startDate, endDate, today },
    kpis: {
      totalReservations: totalReservationsAll,
      pendingReservations: Number(reservationStats?.pending_count || 0),
      arrivalsToday: Number(reservationStats?.arrivals_today || 0),
      departuresToday: Number(reservationStats?.departures_today || 0),
      occupancyRate,
      totalRooms,
      availableRooms: Number(roomStats?.available || 0),
      occupiedRooms,
      cleaningRooms: Number(roomStats?.cleaning || 0),
      maintenanceRooms: Number(roomStats?.maintenance || 0),
      totalRevenue: totalRevenueRange,
      revenueToday,
      revenueWeek,
      revenueMonth,
      adr,
      revpar,
      pendingPaymentsCount,
    },
    series,
    recentReservations,
    upcomingCheckIns,
    recentActivities,
    pendingTasks,
    unreadAlerts,
  });
});

// ==================== RESERVATIONS & CALENDAR ====================
operationsRouter.get('/reservations', requirePermission('reservations.view'), (req, res) => {
  const db = getDb();
  const { search = '', status = '', paymentStatus = '', roomTypeId = '', from = '', to = '' } = req.query;

  let sql = `
    SELECT r.*,
           g.full_name as guest_name, g.email as guest_email, g.phone as guest_phone, g.vip_tier,
           rt.name as room_type_name, rt.category as room_category,
           rm.room_number
    FROM reservations r
    JOIN guests g ON g.id = r.guest_id
    JOIN room_types rt ON rt.id = r.room_type_id
    LEFT JOIN rooms rm ON rm.id = r.room_id
    WHERE 1=1
  `;
  const params: any[] = [];

  if (search) {
    const q = `%${String(search).trim()}%`;
    sql += ` AND (r.reference LIKE ? OR g.full_name LIKE ? OR g.email LIKE ? OR g.phone LIKE ?)`;
    params.push(q, q, q, q);
  }
  if (status && status !== 'All') {
    sql += ` AND r.status = ?`;
    params.push(String(status));
  }
  if (paymentStatus && paymentStatus !== 'All') {
    sql += ` AND r.payment_status = ?`;
    params.push(String(paymentStatus));
  }
  if (roomTypeId && roomTypeId !== 'All') {
    sql += ` AND r.room_type_id = ?`;
    params.push(String(roomTypeId));
  }
  if (from) {
    sql += ` AND r.check_out >= ?`;
    params.push(String(from));
  }
  if (to) {
    sql += ` AND r.check_in <= ?`;
    params.push(String(to));
  }

  sql += ` ORDER BY r.created_at DESC`;
  const rows = db.prepare(sql).all(...params);
  res.json({ reservations: rows });
});

operationsRouter.get('/reservations/calendar', requirePermission('reservations.view'), (req, res) => {
  const db = getDb();
  const today = getAlgiersToday();
  const startDate = String(req.query.startDate || addDays(today, -3));
  const endDate = String(req.query.endDate || addDays(today, 27));

  const rooms = db
    .prepare(
      `SELECT r.*, rt.name as room_type_name, rt.base_price
       FROM rooms r
       JOIN room_types rt ON rt.id = r.room_type_id
       ORDER BY r.floor ASC, r.room_number ASC`
    )
    .all();

  const reservations = db
    .prepare(
      `SELECT res.id, res.reference, res.room_id, res.room_type_id, res.check_in, res.check_out,
              res.status, res.payment_status, res.total_amount, res.paid_amount,
              g.full_name as guest_name, g.vip_tier, rt.name as room_type_name
       FROM reservations res
       JOIN guests g ON g.id = res.guest_id
       JOIN room_types rt ON rt.id = res.room_type_id
       WHERE res.status NOT IN ('Cancelled', 'No Show')
         AND res.check_in <= ? AND res.check_out >= ?
       ORDER BY res.check_in ASC`
    )
    .all(endDate, startDate);

  const blocks = db
    .prepare(
      `SELECT * FROM pricing_rules
       WHERE is_active = 1 AND rule_type = 'block'
         AND start_date <= ? AND end_date >= ?`
    )
    .all(endDate, startDate);

  res.json({ startDate, endDate, rooms, reservations, blocks });
});

operationsRouter.get('/reservations/:id', requirePermission('reservations.view'), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const reservation = db
    .prepare(
      `SELECT r.*,
              g.full_name as guest_name, g.email as guest_email, g.phone as guest_phone,
              g.nationality, g.id_type, g.id_number, g.vip_tier, g.preferences,
              rt.name as room_type_name, rt.base_price, rt.beds, rt.size_sqm,
              rm.room_number, rm.floor
       FROM reservations r
       JOIN guests g ON g.id = r.guest_id
       JOIN room_types rt ON rt.id = r.room_type_id
       LEFT JOIN rooms rm ON rm.id = r.room_id
       WHERE r.id = ?`
    )
    .get(id) as any;

  if (!reservation) {
    res.status(404).json({ error: 'Reservation not found' });
    return;
  }

  if (!hasPermission(req.user, 'guests.view_sensitive')) {
    reservation.id_number = reservation.id_number ? '••••••••' : '';
  }

  const charges = db
    .prepare(`SELECT * FROM reservation_charges WHERE reservation_id = ? ORDER BY created_at DESC`)
    .all(id);
  const payments = db
    .prepare(
      `SELECT p.*, u.full_name as recorded_by_name
       FROM payments p
       LEFT JOIN users u ON u.id = p.recorded_by
       WHERE p.reservation_id = ?
       ORDER BY p.created_at DESC`
    )
    .all(id);

  const availableRooms = findAvailableRooms(
    reservation.room_type_id,
    reservation.check_in,
    reservation.check_out,
    reservation.id
  );

  res.json({ reservation, charges, payments, availableRooms });
});

operationsRouter.post('/reservations', requirePermission('reservations.manage'), (req, res) => {
  const db = getDb();
  const {
    guestId,
    guestName,
    guestEmail = '',
    guestPhone = '',
    nationality = 'Algerian',
    roomTypeId,
    roomId = null,
    checkIn,
    checkOut,
    adults = 2,
    children = 0,
    addons = [],
    promoCode = '',
    status = 'Confirmed',
    source = 'Direct',
    specialRequests = '',
    initialDeposit = 0,
    depositMethod = 'Cash',
  } = req.body ?? {};

  if (!roomTypeId || !checkIn || !checkOut) {
    res.status(400).json({ error: 'Room type, check-in, and check-out dates are required.' });
    return;
  }

  let resolvedGuestId = Number(guestId || 0);
  if (!resolvedGuestId) {
    const cleanName = String(guestName || '').trim();
    if (!cleanName) {
      res.status(400).json({ error: 'Select an existing guest or enter guest full name.' });
      return;
    }
    const gInfo = db
      .prepare(
        `INSERT INTO guests (full_name, email, phone, nationality, special_requests)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(cleanName, String(guestEmail).trim(), String(guestPhone).trim(), nationality, specialRequests);
    resolvedGuestId = Number(gInfo.lastInsertRowid);
  }

  const quote = calculateStayQuote({
    roomTypeId: String(roomTypeId),
    checkIn: String(checkIn),
    checkOut: String(checkOut),
    addonCodes: Array.isArray(addons) ? addons.map(String) : [],
    promoCode: String(promoCode || ''),
  });

  if (quote.validationError) {
    res.status(400).json({ error: quote.validationError });
    return;
  }
  if (quote.availableCount <= 0) {
    res.status(409).json({ error: 'No available rooms for this residence type and date range.' });
    return;
  }

  let assignedRoomId: number | null = roomId ? Number(roomId) : null;
  if (!assignedRoomId) {
    const free = findAvailableRooms(String(roomTypeId), String(checkIn), String(checkOut));
    if (free.length > 0) assignedRoomId = free[0].id;
  }

  const reference = generateReservationReference();
  const info = db
    .prepare(
      `INSERT INTO reservations (
        reference, guest_id, room_type_id, room_id, check_in, check_out, nights,
        adults, children, addons_json, promo_code, discount_amount,
        room_subtotal, addons_subtotal, tax_amount, extra_charges,
        total_amount, paid_amount, payment_status, status, source, special_requests, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, 0, 'Unpaid', ?, ?, ?, ?)`
    )
    .run(
      reference,
      resolvedGuestId,
      String(roomTypeId),
      assignedRoomId,
      String(checkIn),
      String(checkOut),
      quote.nights,
      Number(adults),
      Number(children),
      JSON.stringify(Array.isArray(addons) ? addons : []),
      quote.appliedPromo?.code ?? '',
      quote.discountAmount,
      quote.roomSubtotal,
      quote.addonsSubtotal,
      quote.taxAmount,
      quote.totalAmount,
      String(status),
      String(source),
      String(specialRequests || ''),
      req.user!.id
    );

  const newResId = Number(info.lastInsertRowid);

  // Only record payment if an actual deposit amount > 0 was provided
  const deposit = Number(initialDeposit || 0);
  if (deposit > 0) {
    const settings = getHotelSettings();
    db.prepare(
      `INSERT INTO payments (reservation_id, guest_id, type, category, amount, currency, method, status, reference_code, notes, recorded_by)
       VALUES (?, ?, 'Deposit', 'Accommodation', ?, ?, ?, 'Completed', ?, 'Initial reservation deposit', ?)`
    ).run(
      newResId,
      resolvedGuestId,
      deposit,
      settings.currency || 'DZD',
      String(depositMethod),
      `DEP-${reference}`,
      req.user!.id
    );
    recalculateReservationFinancials(newResId);
  }

  logActivity({
    user: req.user,
    action: 'RESERVATION_CREATED',
    entityType: 'reservation',
    entityId: newResId,
    details: `Created ${reference} (${checkIn} → ${checkOut})`,
    ip: req.ip,
  });

  res.status(201).json({ id: newResId, reference });
});

operationsRouter.put('/reservations/:id', requirePermission('reservations.manage'), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const existing = db.prepare(`SELECT * FROM reservations WHERE id = ?`).get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Reservation not found' });
    return;
  }

  const roomTypeId = String(req.body?.roomTypeId ?? existing.room_type_id);
  const checkIn = String(req.body?.checkIn ?? existing.check_in);
  const checkOut = String(req.body?.checkOut ?? existing.check_out);
  const adults = Number(req.body?.adults ?? existing.adults);
  const children = Number(req.body?.children ?? existing.children);
  const roomId = req.body?.roomId !== undefined ? (req.body.roomId ? Number(req.body.roomId) : null) : existing.room_id;
  const status = String(req.body?.status ?? existing.status);
  const specialRequests = String(req.body?.specialRequests ?? existing.special_requests);
  const arrivalNotes = String(req.body?.arrivalNotes ?? existing.arrival_notes);
  const addons = req.body?.addons !== undefined ? req.body.addons : JSON.parse(existing.addons_json || '[]');
  const promoCode = req.body?.promoCode !== undefined ? String(req.body.promoCode) : existing.promo_code;

  const quote = calculateStayQuote({
    roomTypeId,
    checkIn,
    checkOut,
    addonCodes: addons,
    promoCode,
    excludeReservationId: id,
  });
  if (quote.validationError) {
    res.status(400).json({ error: quote.validationError });
    return;
  }

  db.prepare(
    `UPDATE reservations
     SET room_type_id = ?, room_id = ?, check_in = ?, check_out = ?, nights = ?,
         adults = ?, children = ?, addons_json = ?, promo_code = ?, discount_amount = ?,
         room_subtotal = ?, addons_subtotal = ?, tax_amount = ?, status = ?,
         special_requests = ?, arrival_notes = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    roomTypeId,
    roomId,
    checkIn,
    checkOut,
    quote.nights,
    adults,
    children,
    JSON.stringify(addons),
    quote.appliedPromo?.code ?? promoCode,
    quote.discountAmount,
    quote.roomSubtotal,
    quote.addonsSubtotal,
    quote.taxAmount,
    status,
    specialRequests,
    arrivalNotes,
    id
  );

  recalculateReservationFinancials(id);

  logActivity({
    user: req.user,
    action: 'RESERVATION_UPDATED',
    entityType: 'reservation',
    entityId: id,
    details: `Updated ${existing.reference} (status: ${status})`,
    ip: req.ip,
  });

  res.json({ ok: true });
});

operationsRouter.patch('/reservations/:id/status', requirePermission('reservations.manage', 'checkin.manage'), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const nextStatus = String(req.body?.status || '');
  const validStatuses = ['Pending', 'Confirmed', 'Rejected', 'Checked In', 'Checked Out', 'Cancelled', 'No Show'];
  if (!validStatuses.includes(nextStatus)) {
    res.status(400).json({ error: 'Invalid reservation status' });
    return;
  }

  const existing = db.prepare(`SELECT * FROM reservations WHERE id = ?`).get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Reservation not found' });
    return;
  }

  db.prepare(`UPDATE reservations SET status = ?, updated_at = datetime('now') WHERE id = ?`).run(nextStatus, id);

  if (nextStatus === 'Checked In' && existing.room_id) {
    db.prepare(`UPDATE rooms SET status = 'Occupied', updated_at = datetime('now') WHERE id = ?`).run(existing.room_id);
    db.prepare(`UPDATE reservations SET checked_in_at = datetime('now') WHERE id = ?`).run(id);
  }
  if (nextStatus === 'Checked Out' && existing.room_id) {
    db.prepare(`UPDATE rooms SET status = 'Cleaning', housekeeping_status = 'Dirty', updated_at = datetime('now') WHERE id = ?`).run(existing.room_id);
    db.prepare(`UPDATE reservations SET checked_out_at = datetime('now') WHERE id = ?`).run(id);
    db.prepare(
      `INSERT INTO housekeeping_tasks (room_id, task_type, priority, status, notes, due_date)
       VALUES (?, 'Cleaning', 'High', 'Pending', ?, ?)`
    ).run(existing.room_id, `Post-checkout turnover (${existing.reference})`, getAlgiersToday());
  }
  if ((nextStatus === 'Cancelled' || nextStatus === 'No Show') && existing.room_id && existing.status === 'Checked In') {
    db.prepare(`UPDATE rooms SET status = 'Available', updated_at = datetime('now') WHERE id = ?`).run(existing.room_id);
  }

  logActivity({
    user: req.user,
    action: 'RESERVATION_STATUS_CHANGED',
    entityType: 'reservation',
    entityId: id,
    details: `${existing.reference}: ${existing.status} → ${nextStatus}`,
    ip: req.ip,
  });

  res.json({ ok: true, status: nextStatus });
});

operationsRouter.post('/reservations/:id/charges', requirePermission('reservations.manage', 'checkin.manage', 'finance.manage'), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const { description, category = 'Service', amount } = req.body ?? {};
  const numAmount = Number(amount);
  if (!description || !(numAmount > 0)) {
    res.status(400).json({ error: 'Description and positive amount are required.' });
    return;
  }

  const info = db
    .prepare(
      `INSERT INTO reservation_charges (reservation_id, description, category, amount, created_by)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(id, String(description).trim(), String(category), numAmount, req.user!.id);

  recalculateReservationFinancials(id);

  logActivity({
    user: req.user,
    action: 'RESERVATION_CHARGE_ADDED',
    entityType: 'reservation',
    entityId: id,
    details: `Added ${description} (${numAmount})`,
    ip: req.ip,
  });

  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

// ==================== FRONT DESK CHECK-IN / CHECK-OUT ====================
operationsRouter.get('/frontdesk/overview', requirePermission('checkin.manage', 'reservations.view'), (_req, res) => {
  const db = getDb();
  const today = getAlgiersToday();

  const arrivals = db
    .prepare(
      `SELECT r.*, g.full_name as guest_name, g.phone as guest_phone, g.email as guest_email, g.vip_tier,
              rt.name as room_type_name, rm.room_number, rm.status as room_status, rm.housekeeping_status
       FROM reservations r
       JOIN guests g ON g.id = r.guest_id
       JOIN room_types rt ON rt.id = r.room_type_id
       LEFT JOIN rooms rm ON rm.id = r.room_id
       WHERE r.status IN ('Pending', 'Confirmed') AND r.check_in <= ?
       ORDER BY r.check_in ASC`
    )
    .all(addDays(today, 1));

  const inHouse = db
    .prepare(
      `SELECT r.*, g.full_name as guest_name, g.phone as guest_phone, g.email as guest_email, g.vip_tier,
              rt.name as room_type_name, rm.room_number, rm.floor
       FROM reservations r
       JOIN guests g ON g.id = r.guest_id
       JOIN room_types rt ON rt.id = r.room_type_id
       LEFT JOIN rooms rm ON rm.id = r.room_id
       WHERE r.status = 'Checked In'
       ORDER BY r.check_out ASC`
    )
    .all();

  const departures = db
    .prepare(
      `SELECT r.*, g.full_name as guest_name, g.phone as guest_phone, g.email as guest_email, g.vip_tier,
              rt.name as room_type_name, rm.room_number, rm.floor
       FROM reservations r
       JOIN guests g ON g.id = r.guest_id
       JOIN room_types rt ON rt.id = r.room_type_id
       LEFT JOIN rooms rm ON rm.id = r.room_id
       WHERE r.status = 'Checked In' AND r.check_out <= ?
       ORDER BY r.check_out ASC`
    )
    .all(addDays(today, 1));

  const rooms = db
    .prepare(
      `SELECT r.*, rt.name as room_type_name
       FROM rooms r JOIN room_types rt ON rt.id = r.room_type_id
       ORDER BY r.room_number ASC`
    )
    .all();

  res.json({ today, arrivals, inHouse, departures, rooms });
});

operationsRouter.post('/frontdesk/checkin/:id', requirePermission('checkin.manage'), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const { roomId, arrivalNotes = '', specialRequests } = req.body ?? {};

  const existing = db.prepare(`SELECT * FROM reservations WHERE id = ?`).get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Reservation not found' });
    return;
  }

  const targetRoomId = Number(roomId || existing.room_id);
  if (!targetRoomId) {
    res.status(400).json({ error: 'Please assign an available room before confirming check-in.' });
    return;
  }

  const room = db.prepare(`SELECT * FROM rooms WHERE id = ?`).get(targetRoomId) as any;
  if (!room || room.status === 'Occupied' || room.status === 'Out of Service' || room.is_blocked) {
    res.status(409).json({ error: 'Selected room is not available for check-in.' });
    return;
  }

  db.prepare(
    `UPDATE reservations
     SET room_id = ?, status = 'Checked In', arrival_notes = ?,
         special_requests = COALESCE(?, special_requests),
         checked_in_at = datetime('now'), updated_at = datetime('now')
     WHERE id = ?`
  ).run(targetRoomId, String(arrivalNotes), specialRequests !== undefined ? String(specialRequests) : null, id);

  db.prepare(`UPDATE rooms SET status = 'Occupied', updated_at = datetime('now') WHERE id = ?`).run(targetRoomId);

  logActivity({
    user: req.user,
    action: 'GUEST_CHECKED_IN',
    entityType: 'reservation',
    entityId: id,
    details: `${existing.reference} checked into Room ${room.room_number}`,
    ip: req.ip,
  });

  res.json({ ok: true, roomNumber: room.room_number });
});

operationsRouter.post('/frontdesk/checkout/:id', requirePermission('checkin.manage'), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const { paymentAmount = 0, paymentMethod = 'Cash', notes = '' } = req.body ?? {};

  const existing = db.prepare(`SELECT * FROM reservations WHERE id = ?`).get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Reservation not found' });
    return;
  }

  const payAmt = Number(paymentAmount || 0);
  if (payAmt > 0) {
    const settings = getHotelSettings();
    db.prepare(
      `INSERT INTO payments (reservation_id, guest_id, type, category, amount, currency, method, status, reference_code, notes, recorded_by)
       VALUES (?, ?, 'Payment', 'Final Settlement', ?, ?, ?, 'Completed', ?, ?, ?)`
    ).run(
      id,
      existing.guest_id,
      payAmt,
      settings.currency || 'DZD',
      String(paymentMethod),
      `CHK-${existing.reference}`,
      String(notes || 'Checkout settlement'),
      req.user!.id
    );
    recalculateReservationFinancials(id);
  }

  db.prepare(
    `UPDATE reservations SET status = 'Checked Out', checked_out_at = datetime('now'), updated_at = datetime('now') WHERE id = ?`
  ).run(id);

  if (existing.room_id) {
    db.prepare(
      `UPDATE rooms SET status = 'Cleaning', housekeeping_status = 'Dirty', updated_at = datetime('now') WHERE id = ?`
    ).run(existing.room_id);

    const room = db.prepare(`SELECT room_number FROM rooms WHERE id = ?`).get(existing.room_id) as { room_number: string };

    db.prepare(
      `INSERT INTO housekeeping_tasks (room_id, task_type, priority, status, notes, due_date)
       VALUES (?, 'Cleaning', 'High', 'Pending', ?, ?)`
    ).run(existing.room_id, `Post-checkout cleaning (${existing.reference})`, getAlgiersToday());

    createNotification({
      type: 'housekeeping',
      severity: 'warning',
      title: `Room ${room?.room_number ?? existing.room_id} Needs Cleaning`,
      message: `Checkout completed for ${existing.reference}. High-priority cleaning task created.`,
      linkModule: 'housekeeping',
    });
  }

  logActivity({
    user: req.user,
    action: 'GUEST_CHECKED_OUT',
    entityType: 'reservation',
    entityId: id,
    details: `${existing.reference} checked out${payAmt > 0 ? ` (collected ${payAmt})` : ''}`,
    ip: req.ip,
  });

  res.json({ ok: true });
});

// ==================== ROOMS, ROOM TYPES & PRICING RULES ====================
operationsRouter.get('/rooms/overview', requirePermission('rooms.view'), (_req, res) => {
  const db = getDb();
  const roomTypes = db
    .prepare(`SELECT * FROM room_types ORDER BY sort_order ASC, base_price ASC`)
    .all()
    .map((rt: any) => ({
      ...rt,
      highlights: JSON.parse(rt.highlights_json || '[]'),
      amenities: JSON.parse(rt.amenities_json || '[]'),
      gallery: JSON.parse(rt.gallery_json || '[]'),
      featured: Boolean(rt.featured),
      is_active: Boolean(rt.is_active),
    }));

  const rooms = db
    .prepare(
      `SELECT r.*, rt.name as room_type_name, rt.category, rt.base_price, rt.max_guests, rt.beds, rt.image,
              (SELECT res.reference FROM reservations res WHERE res.room_id = r.id AND res.status = 'Checked In' LIMIT 1) as active_reservation_ref,
              (SELECT g.full_name FROM reservations res JOIN guests g ON g.id = res.guest_id WHERE res.room_id = r.id AND res.status = 'Checked In' LIMIT 1) as current_guest
       FROM rooms r
       JOIN room_types rt ON rt.id = r.room_type_id
       ORDER BY r.floor ASC, r.room_number ASC`
    )
    .all();

  const pricingRules = db
    .prepare(
      `SELECT pr.*, rt.name as room_type_name
       FROM pricing_rules pr
       LEFT JOIN room_types rt ON rt.id = pr.room_type_id
       ORDER BY pr.start_date ASC`
    )
    .all();

  res.json({ roomTypes, rooms, pricingRules });
});

operationsRouter.post('/room-types', requirePermission('rooms.manage'), (req, res) => {
  const db = getDb();
  const b = req.body ?? {};
  const id =
    String(b.id || b.name || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || `suite-${Date.now()}`;

  db.prepare(
    `INSERT INTO room_types (
      id, name, category_label, category, base_price, weekend_price, seasonal_price,
      min_stay, max_stay, short_description, full_description, max_guests, beds, size_sqm,
      highlights_json, amenities_json, image, featured, view_type, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
  ).run(
    id,
    String(b.name || 'New Suite'),
    String(b.category_label || 'Suite'),
    String(b.category || 'Suite'),
    Number(b.base_price || 20000),
    b.weekend_price ? Number(b.weekend_price) : null,
    b.seasonal_price ? Number(b.seasonal_price) : null,
    Number(b.min_stay || 1),
    Number(b.max_stay || 30),
    String(b.short_description || ''),
    String(b.full_description || ''),
    Number(b.max_guests || 2),
    String(b.beds || '1 King Bed'),
    Number(b.size_sqm || 45),
    JSON.stringify(Array.isArray(b.highlights) ? b.highlights : ['Wi-Fi', 'Breakfast']),
    JSON.stringify(Array.isArray(b.amenities) ? b.amenities : []),
    String(b.image || '/assets/aistudio/35ca0da9_0324bff4.jpg'),
    b.featured ? 1 : 0,
    String(b.view_type || 'Bouchaoui 3 View')
  );

  logActivity({
    user: req.user,
    action: 'ROOM_TYPE_CREATED',
    entityType: 'room_type',
    entityId: id,
    details: `Created residence type ${b.name}`,
    ip: req.ip,
  });

  res.status(201).json({ id });
});

operationsRouter.put('/room-types/:id', requirePermission('rooms.manage', 'pricing.manage'), (req, res) => {
  const db = getDb();
  const id = String(req.params.id);
  const existing = db.prepare(`SELECT * FROM room_types WHERE id = ?`).get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Room type not found' });
    return;
  }
  const b = req.body ?? {};
  db.prepare(
    `UPDATE room_types
     SET name = ?, category_label = ?, category = ?, base_price = ?, weekend_price = ?, seasonal_price = ?,
         min_stay = ?, max_stay = ?, short_description = ?, full_description = ?, max_guests = ?,
         beds = ?, size_sqm = ?, highlights_json = ?, amenities_json = ?, image = ?,
         featured = ?, view_type = ?, is_active = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    b.name ?? existing.name,
    b.category_label ?? existing.category_label,
    b.category ?? existing.category,
    Number(b.base_price ?? existing.base_price),
    b.weekend_price !== undefined ? (b.weekend_price ? Number(b.weekend_price) : null) : existing.weekend_price,
    b.seasonal_price !== undefined ? (b.seasonal_price ? Number(b.seasonal_price) : null) : existing.seasonal_price,
    Number(b.min_stay ?? existing.min_stay),
    Number(b.max_stay ?? existing.max_stay),
    b.short_description ?? existing.short_description,
    b.full_description ?? existing.full_description,
    Number(b.max_guests ?? existing.max_guests),
    b.beds ?? existing.beds,
    Number(b.size_sqm ?? existing.size_sqm),
    b.highlights !== undefined ? JSON.stringify(b.highlights) : existing.highlights_json,
    b.amenities !== undefined ? JSON.stringify(b.amenities) : existing.amenities_json,
    b.image ?? existing.image,
    b.featured !== undefined ? (b.featured ? 1 : 0) : existing.featured,
    b.view_type ?? existing.view_type,
    b.is_active !== undefined ? (b.is_active ? 1 : 0) : existing.is_active,
    id
  );

  logActivity({
    user: req.user,
    action: 'ROOM_TYPE_UPDATED',
    entityType: 'room_type',
    entityId: id,
    details: `Updated ${b.name ?? existing.name} (base price: ${b.base_price ?? existing.base_price})`,
    ip: req.ip,
  });

  res.json({ ok: true });
});

operationsRouter.post('/rooms', requirePermission('rooms.manage'), (req, res) => {
  const db = getDb();
  const { room_number, floor = 1, room_type_id, status = 'Available', notes = '' } = req.body ?? {};
  if (!room_number || !room_type_id) {
    res.status(400).json({ error: 'Room number and room type are required.' });
    return;
  }
  try {
    const info = db
      .prepare(
        `INSERT INTO rooms (room_number, floor, room_type_id, status, housekeeping_status, notes)
         VALUES (?, ?, ?, ?, 'Clean', ?)`
      )
      .run(String(room_number).trim(), Number(floor), String(room_type_id), String(status), String(notes));

    logActivity({
      user: req.user,
      action: 'ROOM_ADDED',
      entityType: 'room',
      entityId: String(info.lastInsertRowid),
      details: `Added Room ${room_number}`,
      ip: req.ip,
    });
    res.status(201).json({ id: Number(info.lastInsertRowid) });
  } catch (err: any) {
    res.status(409).json({ error: err?.message?.includes('UNIQUE') ? 'Room number already exists.' : 'Failed to create room.' });
  }
});

operationsRouter.put('/rooms/:id', requirePermission('rooms.manage', 'housekeeping.manage'), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const existing = db.prepare(`SELECT * FROM rooms WHERE id = ?`).get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }
  const b = req.body ?? {};
  const nextStatus = b.status ?? existing.status;
  const nextHk = b.housekeeping_status ?? existing.housekeeping_status;

  db.prepare(
    `UPDATE rooms
     SET room_number = ?, floor = ?, room_type_id = ?, status = ?, housekeeping_status = ?,
         is_blocked = ?, blocked_reason = ?, notes = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    b.room_number ?? existing.room_number,
    Number(b.floor ?? existing.floor),
    b.room_type_id ?? existing.room_type_id,
    nextStatus,
    nextHk,
    b.is_blocked !== undefined ? (b.is_blocked ? 1 : 0) : existing.is_blocked,
    b.blocked_reason ?? existing.blocked_reason,
    b.notes ?? existing.notes,
    id
  );

  if (nextStatus === 'Maintenance' && existing.status !== 'Maintenance') {
    createNotification({
      type: 'maintenance',
      severity: 'warning',
      title: `Room ${existing.room_number} Placed in Maintenance`,
      message: b.notes || 'Room marked for maintenance attention.',
      linkModule: 'housekeeping',
    });
  }

  logActivity({
    user: req.user,
    action: 'ROOM_UPDATED',
    entityType: 'room',
    entityId: id,
    details: `Room ${existing.room_number}: status=${nextStatus}, hk=${nextHk}`,
    ip: req.ip,
  });

  res.json({ ok: true });
});

operationsRouter.delete('/rooms/:id', requirePermission('rooms.manage'), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const active = db
    .prepare(`SELECT id FROM reservations WHERE room_id = ? AND status IN ('Pending', 'Confirmed', 'Checked In') LIMIT 1`)
    .get(id);
  if (active) {
    res.status(409).json({ error: 'Cannot delete a room assigned to active reservations.' });
    return;
  }
  db.prepare(`DELETE FROM rooms WHERE id = ?`).run(id);
  logActivity({
    user: req.user,
    action: 'ROOM_DELETED',
    entityType: 'room',
    entityId: id,
    ip: req.ip,
  });
  res.json({ ok: true });
});

operationsRouter.post('/pricing-rules', requirePermission('pricing.manage'), (req, res) => {
  const db = getDb();
  const b = req.body ?? {};
  if (!b.name || !b.start_date || !b.end_date) {
    res.status(400).json({ error: 'Rule name, start date, and end date are required.' });
    return;
  }
  const info = db
    .prepare(
      `INSERT INTO pricing_rules (name, room_type_id, rule_type, start_date, end_date, price_override, discount_percent, min_stay, max_stay, is_active, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`
    )
    .run(
      String(b.name).trim(),
      b.room_type_id || null,
      String(b.rule_type || 'seasonal'),
      String(b.start_date),
      String(b.end_date),
      b.price_override ? Number(b.price_override) : null,
      b.discount_percent ? Number(b.discount_percent) : null,
      Number(b.min_stay || 1),
      Number(b.max_stay || 30),
      String(b.notes || '')
    );

  logActivity({
    user: req.user,
    action: 'PRICING_RULE_CREATED',
    entityType: 'pricing_rule',
    entityId: String(info.lastInsertRowid),
    details: `${b.name} (${b.rule_type}: ${b.start_date} → ${b.end_date})`,
    ip: req.ip,
  });

  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

operationsRouter.delete('/pricing-rules/:id', requirePermission('pricing.manage'), (req, res) => {
  const db = getDb();
  db.prepare(`DELETE FROM pricing_rules WHERE id = ?`).run(Number(req.params.id));
  res.json({ ok: true });
});

// ==================== GUESTS CRM ====================
operationsRouter.get('/guests', requirePermission('guests.view'), (req, res) => {
  const db = getDb();
  const { search = '', vip = '' } = req.query;
  const canSeeSensitive = hasPermission(req.user, 'guests.view_sensitive');

  let sql = `
    SELECT g.*,
           (SELECT COUNT(*) FROM reservations r WHERE r.guest_id = g.id) as stays_count,
           (SELECT COALESCE(SUM(p.amount), 0) FROM payments p WHERE p.guest_id = g.id AND p.type IN ('Payment', 'Deposit', 'Restaurant', 'Service') AND p.status = 'Completed') as total_spent,
           (SELECT MAX(r.check_in) FROM reservations r WHERE r.guest_id = g.id) as last_stay
    FROM guests g
    WHERE 1=1
  `;
  const params: any[] = [];
  if (search) {
    const q = `%${String(search).trim()}%`;
    sql += ` AND (g.full_name LIKE ? OR g.email LIKE ? OR g.phone LIKE ? OR g.nationality LIKE ?)`;
    params.push(q, q, q, q);
  }
  if (vip && vip !== 'All') {
    sql += ` AND g.vip_tier = ?`;
    params.push(String(vip));
  }
  sql += ` ORDER BY g.created_at DESC`;

  const guests = db.prepare(sql).all(...params).map((g: any) => ({
    ...g,
    id_number: canSeeSensitive ? g.id_number : g.id_number ? '•••••••• (Restricted)' : '',
    canViewSensitive: canSeeSensitive,
  }));

  res.json({ guests });
});

operationsRouter.get('/guests/:id', requirePermission('guests.view'), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const canSeeSensitive = hasPermission(req.user, 'guests.view_sensitive');

  const guest = db.prepare(`SELECT * FROM guests WHERE id = ?`).get(id) as any;
  if (!guest) {
    res.status(404).json({ error: 'Guest not found' });
    return;
  }
  if (!canSeeSensitive) {
    guest.id_number = guest.id_number ? '•••••••• (Restricted)' : '';
  }

  const reservations = db
    .prepare(
      `SELECT r.*, rt.name as room_type_name, rm.room_number
       FROM reservations r
       JOIN room_types rt ON rt.id = r.room_type_id
       LEFT JOIN rooms rm ON rm.id = r.room_id
       WHERE r.guest_id = ?
       ORDER BY r.check_in DESC`
    )
    .all(id);

  const totalSpent = (
    db
      .prepare(
        `SELECT COALESCE(SUM(amount), 0) as total FROM payments
         WHERE guest_id = ? AND type IN ('Payment', 'Deposit', 'Restaurant', 'Service') AND status = 'Completed'`
      )
      .get(id) as { total: number }
  ).total;

  res.json({ guest: { ...guest, total_spent: totalSpent, canViewSensitive: canSeeSensitive }, reservations });
});

operationsRouter.post('/guests', requirePermission('guests.manage'), (req, res) => {
  const db = getDb();
  const b = req.body ?? {};
  if (!String(b.full_name || '').trim()) {
    res.status(400).json({ error: 'Guest full name is required.' });
    return;
  }
  const info = db
    .prepare(
      `INSERT INTO guests (full_name, email, phone, nationality, id_type, id_number, vip_tier, preferences, special_requests, internal_notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      String(b.full_name).trim(),
      String(b.email || '').trim(),
      String(b.phone || '').trim(),
      String(b.nationality || 'Algerian'),
      String(b.id_type || 'National ID'),
      String(b.id_number || ''),
      String(b.vip_tier || 'Standard'),
      String(b.preferences || ''),
      String(b.special_requests || ''),
      String(b.internal_notes || '')
    );

  logActivity({
    user: req.user,
    action: 'GUEST_CREATED',
    entityType: 'guest',
    entityId: String(info.lastInsertRowid),
    details: `Added guest ${b.full_name}`,
    ip: req.ip,
  });

  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

operationsRouter.put('/guests/:id', requirePermission('guests.manage'), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const existing = db.prepare(`SELECT * FROM guests WHERE id = ?`).get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Guest not found' });
    return;
  }
  const b = req.body ?? {};
  const canEditSensitive = hasPermission(req.user, 'guests.view_sensitive');

  db.prepare(
    `UPDATE guests
     SET full_name = ?, email = ?, phone = ?, nationality = ?, id_type = ?, id_number = ?,
         vip_tier = ?, preferences = ?, special_requests = ?, internal_notes = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    b.full_name ?? existing.full_name,
    b.email ?? existing.email,
    b.phone ?? existing.phone,
    b.nationality ?? existing.nationality,
    b.id_type ?? existing.id_type,
    canEditSensitive && b.id_number !== undefined ? b.id_number : existing.id_number,
    b.vip_tier ?? existing.vip_tier,
    b.preferences ?? existing.preferences,
    b.special_requests ?? existing.special_requests,
    b.internal_notes ?? existing.internal_notes,
    id
  );

  logActivity({
    user: req.user,
    action: 'GUEST_UPDATED',
    entityType: 'guest',
    entityId: id,
    details: `Updated guest profile ${b.full_name ?? existing.full_name}`,
    ip: req.ip,
  });

  res.json({ ok: true });
});

// ==================== HOUSEKEEPING ====================
operationsRouter.get('/housekeeping', requirePermission('housekeeping.view'), (_req, res) => {
  const db = getDb();
  const tasks = db
    .prepare(
      `SELECT t.*, rm.room_number, rm.floor, rm.status as room_status, rm.housekeeping_status,
              rt.name as room_type_name, u.full_name as assigned_name
       FROM housekeeping_tasks t
       JOIN rooms rm ON rm.id = t.room_id
       JOIN room_types rt ON rt.id = rm.room_type_id
       LEFT JOIN users u ON u.id = t.assigned_to
       ORDER BY CASE t.status WHEN 'Pending' THEN 1 WHEN 'In Progress' THEN 2 WHEN 'Completed' THEN 3 ELSE 4 END,
                CASE t.priority WHEN 'Urgent' THEN 1 WHEN 'High' THEN 2 WHEN 'Normal' THEN 3 ELSE 4 END,
                t.created_at DESC`
    )
    .all();

  const rooms = db
    .prepare(
      `SELECT r.*, rt.name as room_type_name
       FROM rooms r JOIN room_types rt ON rt.id = r.room_type_id
       ORDER BY r.floor ASC, r.room_number ASC`
    )
    .all();

  const staff = db
    .prepare(
      `SELECT id, full_name, role FROM users WHERE is_active = 1 ORDER BY full_name ASC`
    )
    .all();

  res.json({ tasks, rooms, staff });
});

operationsRouter.post('/housekeeping/tasks', requirePermission('housekeeping.manage'), (req, res) => {
  const db = getDb();
  const { room_id, task_type = 'Cleaning', priority = 'Normal', assigned_to = null, notes = '', due_date } = req.body ?? {};
  if (!room_id) {
    res.status(400).json({ error: 'Room selection is required.' });
    return;
  }

  const info = db
    .prepare(
      `INSERT INTO housekeeping_tasks (room_id, task_type, priority, status, assigned_to, notes, due_date)
       VALUES (?, ?, ?, 'Pending', ?, ?, ?)`
    )
    .run(Number(room_id), String(task_type), String(priority), assigned_to ? Number(assigned_to) : null, String(notes), due_date || getAlgiersToday());

  if (task_type === 'Maintenance') {
    db.prepare(`UPDATE rooms SET status = 'Maintenance', updated_at = datetime('now') WHERE id = ?`).run(Number(room_id));
  } else {
    db.prepare(`UPDATE rooms SET housekeeping_status = 'Dirty', status = CASE WHEN status = 'Available' THEN 'Cleaning' ELSE status END, updated_at = datetime('now') WHERE id = ?`).run(Number(room_id));
  }

  logActivity({
    user: req.user,
    action: 'HOUSEKEEPING_TASK_CREATED',
    entityType: 'housekeeping_task',
    entityId: String(info.lastInsertRowid),
    details: `${task_type} (${priority}) for room #${room_id}`,
    ip: req.ip,
  });

  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

operationsRouter.patch('/housekeeping/tasks/:id', requirePermission('housekeeping.manage'), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const existing = db.prepare(`SELECT * FROM housekeeping_tasks WHERE id = ?`).get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  const status = req.body?.status ?? existing.status;
  const priority = req.body?.priority ?? existing.priority;
  const assignedTo = req.body?.assigned_to !== undefined ? (req.body.assigned_to ? Number(req.body.assigned_to) : null) : existing.assigned_to;
  const notes = req.body?.notes ?? existing.notes;
  const completedAt = status === 'Completed' || status === 'Verified' ? new Date().toISOString() : existing.completed_at;

  db.prepare(
    `UPDATE housekeeping_tasks
     SET status = ?, priority = ?, assigned_to = ?, notes = ?, completed_at = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(status, priority, assignedTo, notes, completedAt, id);

  // Sync physical room status cleanly
  if (status === 'In Progress') {
    db.prepare(`UPDATE rooms SET housekeeping_status = 'In Progress', updated_at = datetime('now') WHERE id = ?`).run(existing.room_id);
  } else if (status === 'Completed' || status === 'Verified') {
    const hkStatus = status === 'Verified' ? 'Inspected' : 'Clean';
    db.prepare(
      `UPDATE rooms
       SET housekeeping_status = ?,
           status = CASE WHEN status IN ('Cleaning', 'Maintenance') THEN 'Available' ELSE status END,
           updated_at = datetime('now')
       WHERE id = ?`
    ).run(hkStatus, existing.room_id);
  }

  logActivity({
    user: req.user,
    action: 'HOUSEKEEPING_TASK_UPDATED',
    entityType: 'housekeeping_task',
    entityId: id,
    details: `Task #${id} → ${status}`,
    ip: req.ip,
  });

  res.json({ ok: true });
});

operationsRouter.delete('/housekeeping/tasks/:id', requirePermission('housekeeping.manage'), (req, res) => {
  const db = getDb();
  db.prepare(`DELETE FROM housekeeping_tasks WHERE id = ?`).run(Number(req.params.id));
  res.json({ ok: true });
});

// Keep requireAuth imported/used for quick session ping
operationsRouter.get('/ping', requireAuth, (_req, res) => res.json({ ok: true }));
