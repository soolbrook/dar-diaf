import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { Router } from 'express';
import { getDb } from '../db.ts';
import {
  ALL_PERMISSIONS,
  createNotification,
  hashPassword,
  logActivity,
  requirePermission,
  ROLE_DEFAULT_PERMISSIONS,
  StaffRole,
} from '../auth.ts';
import {
  addDays,
  diffDays,
  getAlgiersToday,
  getHotelSettings,
  recalculateReservationFinancials,
} from '../helpers.ts';

export const businessRouter = Router();

// ==================== HOTEL SERVICES & REQUESTS ====================
businessRouter.get('/services', requirePermission('services.view'), (_req, res) => {
  const db = getDb();
  const services = db.prepare(`SELECT * FROM hotel_services ORDER BY is_offered DESC, id ASC`).all();
  const requests = db
    .prepare(
      `SELECT sr.*, hs.name as service_name, hs.category as service_category,
              rm.room_number, res.reference as reservation_ref, u.full_name as assigned_name
       FROM service_requests sr
       JOIN hotel_services hs ON hs.id = sr.service_id
       LEFT JOIN rooms rm ON rm.id = sr.room_id
       LEFT JOIN reservations res ON res.id = sr.reservation_id
       LEFT JOIN users u ON u.id = sr.assigned_to
       ORDER BY sr.created_at DESC`
    )
    .all();
  res.json({ services, requests });
});

businessRouter.put('/services/:id', requirePermission('services.manage'), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const existing = db.prepare(`SELECT * FROM hotel_services WHERE id = ?`).get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Service not found' });
    return;
  }
  const b = req.body ?? {};
  db.prepare(
    `UPDATE hotel_services
     SET name = ?, description = ?, price = ?, billing = ?, is_offered = ?, is_enabled = ?,
         schedule = ?, contact_ext = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    b.name ?? existing.name,
    b.description ?? existing.description,
    Number(b.price ?? existing.price),
    b.billing ?? existing.billing,
    b.is_offered !== undefined ? (b.is_offered ? 1 : 0) : existing.is_offered,
    b.is_enabled !== undefined ? (b.is_enabled ? 1 : 0) : existing.is_enabled,
    b.schedule ?? existing.schedule,
    b.contact_ext ?? existing.contact_ext,
    id
  );
  logActivity({
    user: req.user,
    action: 'SERVICE_UPDATED',
    entityType: 'hotel_service',
    entityId: id,
    details: `${b.name ?? existing.name} (offered=${b.is_offered ?? existing.is_offered})`,
    ip: req.ip,
  });
  res.json({ ok: true });
});

businessRouter.post('/service-requests', requirePermission('services.manage'), (req, res) => {
  const db = getDb();
  const { service_id, reservation_id = null, room_id = null, guest_name, details = '', amount = 0 } = req.body ?? {};
  if (!service_id || !String(guest_name || '').trim()) {
    res.status(400).json({ error: 'Service and guest name are required.' });
    return;
  }
  const svc = db.prepare(`SELECT * FROM hotel_services WHERE id = ?`).get(Number(service_id)) as any;
  const chargeAmount = Number(amount || svc?.price || 0);

  const info = db
    .prepare(
      `INSERT INTO service_requests (service_id, reservation_id, room_id, guest_name, details, amount, status)
       VALUES (?, ?, ?, ?, ?, ?, 'Requested')`
    )
    .run(
      Number(service_id),
      reservation_id ? Number(reservation_id) : null,
      room_id ? Number(room_id) : null,
      String(guest_name).trim(),
      String(details),
      chargeAmount
    );

  if (reservation_id && chargeAmount > 0) {
    db.prepare(
      `INSERT INTO reservation_charges (reservation_id, description, category, amount, created_by)
       VALUES (?, ?, 'Service', ?, ?)`
    ).run(Number(reservation_id), svc?.name || 'Hotel Service', chargeAmount, req.user!.id);
    recalculateReservationFinancials(Number(reservation_id));
  }

  logActivity({
    user: req.user,
    action: 'SERVICE_REQUEST_CREATED',
    entityType: 'service_request',
    entityId: String(info.lastInsertRowid),
    details: `${svc?.name} for ${guest_name}`,
    ip: req.ip,
  });

  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

businessRouter.patch('/service-requests/:id', requirePermission('services.manage'), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const { status } = req.body ?? {};
  db.prepare(`UPDATE service_requests SET status = ?, updated_at = datetime('now') WHERE id = ?`).run(String(status), id);
  res.json({ ok: true });
});

// ==================== RESTAURANT Maninine ====================
businessRouter.get('/restaurant/overview', requirePermission('restaurant.view'), (_req, res) => {
  const db = getDb();
  const today = getAlgiersToday();

  const menu = db.prepare(`SELECT * FROM restaurant_menu_items ORDER BY category ASC, name ASC`).all();
  const tables = db.prepare(`SELECT * FROM restaurant_tables ORDER BY table_number ASC`).all();
  const orders = db
    .prepare(
      `SELECT o.*, t.table_number, rm.room_number, res.reference as reservation_ref
       FROM restaurant_orders o
       LEFT JOIN restaurant_tables t ON t.id = o.table_id
       LEFT JOIN rooms rm ON rm.id = o.room_id
       LEFT JOIN reservations res ON res.id = o.reservation_id
       ORDER BY o.created_at DESC
       LIMIT 60`
    )
    .all()
    .map((o: any) => ({ ...o, items: JSON.parse(o.items_json || '[]') }));

  const dailySales = (
    db
      .prepare(
        `SELECT COALESCE(SUM(total_amount), 0) as total, COUNT(*) as count
         FROM restaurant_orders
         WHERE date(created_at) = ? AND status IN ('Served', 'Paid')`
      )
      .get(today) as { total: number; count: number }
  );

  const activeRooms = db
    .prepare(
      `SELECT res.id as reservation_id, res.reference, rm.id as room_id, rm.room_number, g.full_name as guest_name
       FROM reservations res
       JOIN rooms rm ON rm.id = res.room_id
       JOIN guests g ON g.id = res.guest_id
       WHERE res.status = 'Checked In'
       ORDER BY rm.room_number ASC`
    )
    .all();

  res.json({ menu, tables, orders, dailySales, activeRooms });
});

businessRouter.post('/restaurant/menu', requirePermission('restaurant.manage'), (req, res) => {
  const db = getDb();
  const { name, category = 'Mains', description = '', price, image = '', is_room_service = 1 } = req.body ?? {};
  if (!name || !(Number(price) >= 0)) {
    res.status(400).json({ error: 'Dish name and price are required.' });
    return;
  }
  const info = db
    .prepare(
      `INSERT INTO restaurant_menu_items (name, category, description, price, image, is_available, is_room_service)
       VALUES (?, ?, ?, ?, ?, 1, ?)`
    )
    .run(String(name).trim(), String(category), String(description), Number(price), String(image), is_room_service ? 1 : 0);
  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

businessRouter.put('/restaurant/menu/:id', requirePermission('restaurant.manage'), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const existing = db.prepare(`SELECT * FROM restaurant_menu_items WHERE id = ?`).get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Menu item not found' });
    return;
  }
  const b = req.body ?? {};
  db.prepare(
    `UPDATE restaurant_menu_items
     SET name = ?, category = ?, description = ?, price = ?, image = ?, is_available = ?, is_room_service = ?
     WHERE id = ?`
  ).run(
    b.name ?? existing.name,
    b.category ?? existing.category,
    b.description ?? existing.description,
    Number(b.price ?? existing.price),
    b.image ?? existing.image,
    b.is_available !== undefined ? (b.is_available ? 1 : 0) : existing.is_available,
    b.is_room_service !== undefined ? (b.is_room_service ? 1 : 0) : existing.is_room_service,
    id
  );
  res.json({ ok: true });
});

businessRouter.delete('/restaurant/menu/:id', requirePermission('restaurant.manage'), (req, res) => {
  const db = getDb();
  db.prepare(`DELETE FROM restaurant_menu_items WHERE id = ?`).run(Number(req.params.id));
  res.json({ ok: true });
});

businessRouter.patch('/restaurant/tables/:id', requirePermission('restaurant.manage'), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const { status, current_guest = '', reservation_time = '' } = req.body ?? {};
  db.prepare(
    `UPDATE restaurant_tables SET status = ?, current_guest = ?, reservation_time = ? WHERE id = ?`
  ).run(String(status), String(current_guest), String(reservation_time), id);
  res.json({ ok: true });
});

businessRouter.post('/restaurant/orders', requirePermission('restaurant.manage'), (req, res) => {
  const db = getDb();
  const {
    order_type = 'Dine-In',
    table_id = null,
    room_id = null,
    reservation_id = null,
    guest_name = 'Walk-In Guest',
    items = [],
    post_to_room = false,
    notes = '',
  } = req.body ?? {};

  if (!Array.isArray(items) || items.length === 0) {
    res.status(400).json({ error: 'Add at least one menu item to create an order.' });
    return;
  }

  const totalAmount = items.reduce(
    (sum: number, it: any) => sum + Number(it.price || 0) * Number(it.quantity || 1),
    0
  );
  const orderNumber = `T30-${Math.floor(10000 + Math.random() * 90000)}`;

  const info = db
    .prepare(
      `INSERT INTO restaurant_orders (order_number, order_type, table_id, room_id, reservation_id, guest_name, items_json, total_amount, status, posted_to_room, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?, ?)`
    )
    .run(
      orderNumber,
      String(order_type),
      table_id ? Number(table_id) : null,
      room_id ? Number(room_id) : null,
      reservation_id ? Number(reservation_id) : null,
      String(guest_name),
      JSON.stringify(items),
      totalAmount,
      post_to_room ? 1 : 0,
      String(notes)
    );

  if (table_id) {
    db.prepare(`UPDATE restaurant_tables SET status = 'Occupied', current_guest = ? WHERE id = ?`).run(
      String(guest_name),
      Number(table_id)
    );
  }

  if (post_to_room && reservation_id && totalAmount > 0) {
    db.prepare(
      `INSERT INTO reservation_charges (reservation_id, description, category, amount, created_by)
       VALUES (?, ?, 'Restaurant', ?, ?)`
    ).run(Number(reservation_id), `Maninine Order ${orderNumber}`, totalAmount, req.user!.id);
    recalculateReservationFinancials(Number(reservation_id));
  }

  logActivity({
    user: req.user,
    action: 'RESTAURANT_ORDER_CREATED',
    entityType: 'restaurant_order',
    entityId: String(info.lastInsertRowid),
    details: `${orderNumber} (${order_type}) · ${totalAmount}`,
    ip: req.ip,
  });

  res.status(201).json({ id: Number(info.lastInsertRowid), orderNumber });
});

businessRouter.patch('/restaurant/orders/:id', requirePermission('restaurant.manage'), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const { status, payment_method = 'Cash' } = req.body ?? {};
  const existing = db.prepare(`SELECT * FROM restaurant_orders WHERE id = ?`).get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Order not found' });
    return;
  }

  db.prepare(`UPDATE restaurant_orders SET status = ?, updated_at = datetime('now') WHERE id = ?`).run(String(status), id);

  // If paid directly (not posted to room), record real payment in finance ledger
  if (status === 'Paid' && existing.status !== 'Paid' && !existing.posted_to_room && existing.total_amount > 0) {
    const settings = getHotelSettings();
    db.prepare(
      `INSERT INTO payments (reservation_id, type, category, amount, currency, method, status, reference_code, notes, recorded_by)
       VALUES (?, 'Restaurant', 'Maninine Restaurant', ?, ?, ?, 'Completed', ?, ?, ?)`
    ).run(
      existing.reservation_id ?? null,
      existing.total_amount,
      settings.currency || 'DZD',
      String(payment_method),
      existing.order_number,
      `${existing.order_type} - ${existing.guest_name}`,
      req.user!.id
    );
    if (existing.table_id) {
      db.prepare(`UPDATE restaurant_tables SET status = 'Available', current_guest = '' WHERE id = ?`).run(existing.table_id);
    }
  }

  res.json({ ok: true });
});

// ==================== OFFERS & PROMOTIONS ====================
businessRouter.get('/promotions', requirePermission('promotions.manage', 'reservations.view'), (_req, res) => {
  const db = getDb();
  const rows = db
    .prepare(`SELECT * FROM promotions ORDER BY created_at DESC`)
    .all()
    .map((p: any) => ({
      ...p,
      applicable_room_types: JSON.parse(p.applicable_room_types_json || '[]'),
      is_active: Boolean(p.is_active),
      show_on_website: Boolean(p.show_on_website),
    }));
  res.json({ promotions: rows });
});

businessRouter.post('/promotions', requirePermission('promotions.manage'), (req, res) => {
  const db = getDb();
  const b = req.body ?? {};
  if (!b.title || !b.code || !b.start_date || !b.end_date) {
    res.status(400).json({ error: 'Title, promo code, start date, and end date are required.' });
    return;
  }
  try {
    const info = db
      .prepare(
        `INSERT INTO promotions (title, code, description, image, discount_type, discount_value, start_date, end_date, applicable_room_types_json, is_active, show_on_website)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        String(b.title).trim(),
        String(b.code).trim().toUpperCase(),
        String(b.description || ''),
        String(b.image || ''),
        String(b.discount_type || 'percentage'),
        Number(b.discount_value || 10),
        String(b.start_date),
        String(b.end_date),
        JSON.stringify(Array.isArray(b.applicable_room_types) ? b.applicable_room_types : []),
        b.is_active !== false ? 1 : 0,
        b.show_on_website !== false ? 1 : 0
      );
    logActivity({
      user: req.user,
      action: 'PROMOTION_CREATED',
      entityType: 'promotion',
      entityId: String(info.lastInsertRowid),
      details: `${b.title} (${b.code})`,
      ip: req.ip,
    });
    res.status(201).json({ id: Number(info.lastInsertRowid) });
  } catch (err: any) {
    res.status(409).json({ error: err?.message?.includes('UNIQUE') ? 'Promo code already exists.' : 'Failed to save promotion.' });
  }
});

businessRouter.put('/promotions/:id', requirePermission('promotions.manage'), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const existing = db.prepare(`SELECT * FROM promotions WHERE id = ?`).get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Promotion not found' });
    return;
  }
  const b = req.body ?? {};
  db.prepare(
    `UPDATE promotions
     SET title = ?, code = ?, description = ?, image = ?, discount_type = ?, discount_value = ?,
         start_date = ?, end_date = ?, applicable_room_types_json = ?, is_active = ?, show_on_website = ?,
         updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    b.title ?? existing.title,
    (b.code ?? existing.code).toUpperCase(),
    b.description ?? existing.description,
    b.image ?? existing.image,
    b.discount_type ?? existing.discount_type,
    Number(b.discount_value ?? existing.discount_value),
    b.start_date ?? existing.start_date,
    b.end_date ?? existing.end_date,
    b.applicable_room_types !== undefined
      ? JSON.stringify(b.applicable_room_types)
      : existing.applicable_room_types_json,
    b.is_active !== undefined ? (b.is_active ? 1 : 0) : existing.is_active,
    b.show_on_website !== undefined ? (b.show_on_website ? 1 : 0) : existing.show_on_website,
    id
  );
  res.json({ ok: true });
});

businessRouter.delete('/promotions/:id', requirePermission('promotions.manage'), (req, res) => {
  const db = getDb();
  db.prepare(`DELETE FROM promotions WHERE id = ?`).run(Number(req.params.id));
  res.json({ ok: true });
});

// ==================== REVIEWS & FEEDBACK (ZERO FAKE REVIEWS) ====================
businessRouter.get('/reviews', requirePermission('reviews.manage'), (req, res) => {
  const db = getDb();
  const { rating = '', status = '' } = req.query;
  let sql = `SELECT r.*, u.full_name as replied_by_name FROM reviews r LEFT JOIN users u ON u.id = r.replied_by WHERE 1=1`;
  const params: any[] = [];
  if (rating && rating !== 'All') {
    sql += ` AND r.rating = ?`;
    params.push(Number(rating));
  }
  if (status && status !== 'All') {
    sql += ` AND r.status = ?`;
    params.push(String(status));
  }
  sql += ` ORDER BY r.created_at DESC`;
  const reviews = db.prepare(sql).all(...params);

  const stats = db
    .prepare(
      `SELECT COUNT(*) as total,
              COALESCE(AVG(rating), 0) as average_rating,
              SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END) as five_star,
              SUM(CASE WHEN rating = 4 THEN 1 ELSE 0 END) as four_star,
              SUM(CASE WHEN rating = 3 THEN 1 ELSE 0 END) as three_star,
              SUM(CASE WHEN rating <= 2 THEN 1 ELSE 0 END) as low_star,
              SUM(CASE WHEN status = 'Published' AND is_featured_testimonial = 1 THEN 1 ELSE 0 END) as featured_count
       FROM reviews`
    )
    .get();

  res.json({ reviews, stats });
});

businessRouter.patch('/reviews/:id', requirePermission('reviews.manage'), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const existing = db.prepare(`SELECT * FROM reviews WHERE id = ?`).get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Review not found' });
    return;
  }
  const b = req.body ?? {};
  const nextReply = b.reply !== undefined ? String(b.reply) : existing.reply;
  const repliedAt = b.reply && b.reply !== existing.reply ? new Date().toISOString() : existing.replied_at;

  db.prepare(
    `UPDATE reviews
     SET status = ?, is_featured_testimonial = ?, reply = ?, replied_by = ?, replied_at = ?
     WHERE id = ?`
  ).run(
    b.status ?? existing.status,
    b.is_featured_testimonial !== undefined
      ? b.is_featured_testimonial
        ? 1
        : 0
      : existing.is_featured_testimonial,
    nextReply,
    b.reply ? req.user!.id : existing.replied_by,
    repliedAt,
    id
  );

  logActivity({
    user: req.user,
    action: 'REVIEW_UPDATED',
    entityType: 'review',
    entityId: id,
    details: `Status=${b.status ?? existing.status}`,
    ip: req.ip,
  });

  res.json({ ok: true });
});

// ==================== FINANCE & PAYMENTS ====================
businessRouter.get('/finance/overview', requirePermission('finance.view'), (req, res) => {
  const db = getDb();
  const today = getAlgiersToday();
  const startDate = String(req.query.startDate || addDays(today, -29));
  const endDate = String(req.query.endDate || today);

  const summary = db
    .prepare(
      `SELECT
        COALESCE(SUM(CASE WHEN type IN ('Payment', 'Deposit', 'Restaurant', 'Service') AND status = 'Completed' THEN amount ELSE 0 END), 0) as payments_received,
        COALESCE(SUM(CASE WHEN type = 'Refund' AND status = 'Completed' THEN amount ELSE 0 END), 0) as refunds,
        COALESCE(SUM(CASE WHEN type = 'Expense' AND status = 'Completed' THEN amount ELSE 0 END), 0) as expenses
       FROM payments
       WHERE date(created_at) BETWEEN ? AND ?`
    )
    .get(startDate, endDate) as any;

  const pendingRow = db
    .prepare(
      `SELECT COALESCE(SUM(MAX(0, total_amount - paid_amount)), 0) as pending_balance
       FROM reservations
       WHERE status IN ('Pending', 'Confirmed', 'Checked In')`
    )
    .get() as { pending_balance: number };

  const byMethod = db
    .prepare(
      `SELECT method, COALESCE(SUM(amount), 0) as total, COUNT(*) as count
       FROM payments
       WHERE type IN ('Payment', 'Deposit', 'Restaurant', 'Service') AND status = 'Completed'
         AND date(created_at) BETWEEN ? AND ?
       GROUP BY method
       ORDER BY total DESC`
    )
    .all(startDate, endDate);

  const byRoomType = db
    .prepare(
      `SELECT rt.name, COALESCE(SUM(r.paid_amount), 0) as paid_revenue, COALESCE(SUM(r.total_amount), 0) as booked_value, COUNT(r.id) as bookings
       FROM room_types rt
       LEFT JOIN reservations r ON r.room_type_id = rt.id AND r.status != 'Cancelled' AND date(r.created_at) BETWEEN ? AND ?
       GROUP BY rt.id
       ORDER BY paid_revenue DESC, booked_value DESC`
    )
    .all(startDate, endDate);

  const transactions = db
    .prepare(
      `SELECT p.*, r.reference as reservation_ref, g.full_name as guest_name, u.full_name as recorded_by_name
       FROM payments p
       LEFT JOIN reservations r ON r.id = p.reservation_id
       LEFT JOIN guests g ON g.id = p.guest_id
       LEFT JOIN users u ON u.id = p.recorded_by
       WHERE date(p.created_at) BETWEEN ? AND ?
       ORDER BY p.created_at DESC`
    )
    .all(startDate, endDate);

  const totalRevenue = Math.max(0, Number(summary.payments_received || 0) - Number(summary.refunds || 0));

  res.json({
    dateRange: { startDate, endDate },
    summary: {
      totalRevenue,
      paymentsReceived: Number(summary.payments_received || 0),
      pendingPayments: Number(pendingRow?.pending_balance || 0),
      refunds: Number(summary.refunds || 0),
      expenses: Number(summary.expenses || 0),
      netProfit: totalRevenue - Number(summary.expenses || 0),
    },
    byMethod,
    byRoomType,
    transactions,
  });
});

businessRouter.post('/payments', requirePermission('finance.manage'), (req, res) => {
  const db = getDb();
  const settings = getHotelSettings();
  const {
    reservation_id = null,
    guest_id = null,
    type = 'Payment',
    category = 'Accommodation',
    amount,
    method = 'Cash',
    status = 'Completed',
    reference_code = '',
    notes = '',
  } = req.body ?? {};

  const numAmount = Number(amount);
  if (!(numAmount > 0)) {
    res.status(400).json({ error: 'Amount must be greater than zero.' });
    return;
  }

  let resolvedGuestId = guest_id ? Number(guest_id) : null;
  if (reservation_id && !resolvedGuestId) {
    const r = db.prepare(`SELECT guest_id FROM reservations WHERE id = ?`).get(Number(reservation_id)) as { guest_id: number } | undefined;
    if (r) resolvedGuestId = r.guest_id;
  }

  const refCode = String(reference_code || `TX-${Date.now().toString().slice(-6)}`);
  const info = db
    .prepare(
      `INSERT INTO payments (reservation_id, guest_id, type, category, amount, currency, method, status, reference_code, notes, recorded_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      reservation_id ? Number(reservation_id) : null,
      resolvedGuestId,
      String(type),
      String(category),
      numAmount,
      settings.currency || 'DZD',
      String(method),
      String(status),
      refCode,
      String(notes),
      req.user!.id
    );

  if (reservation_id) {
    recalculateReservationFinancials(Number(reservation_id));
  }

  logActivity({
    user: req.user,
    action: `FINANCE_${String(type).toUpperCase()}_RECORDED`,
    entityType: 'payment',
    entityId: String(info.lastInsertRowid),
    details: `${type} · ${numAmount} ${settings.currency || 'DZD'} via ${method} (${refCode})`,
    ip: req.ip,
  });

  res.status(201).json({ id: Number(info.lastInsertRowid), reference_code: refCode });
});

// ==================== REPORTS & ANALYTICS ====================
businessRouter.get('/reports', requirePermission('reports.view'), (req, res) => {
  const db = getDb();
  const today = getAlgiersToday();
  const startDate = String(req.query.startDate || addDays(today, -29));
  const endDate = String(req.query.endDate || today);
  const rangeDays = Math.max(1, diffDays(startDate, endDate) + 1);

  const totalRooms = (db.prepare(`SELECT COUNT(*) as c FROM rooms`).get() as { c: number }).c;

  const resAgg = db
    .prepare(
      `SELECT
        COUNT(*) as total_bookings,
        SUM(CASE WHEN status = 'Cancelled' THEN 1 ELSE 0 END) as cancelled,
        SUM(CASE WHEN status = 'No Show' THEN 1 ELSE 0 END) as no_shows,
        SUM(CASE WHEN status = 'Checked In' THEN 1 ELSE 0 END) as checked_in,
        SUM(CASE WHEN status = 'Checked Out' THEN 1 ELSE 0 END) as checked_out,
        COALESCE(SUM(CASE WHEN status IN ('Confirmed', 'Checked In', 'Checked Out') THEN nights ELSE 0 END), 0) as sold_nights,
        COALESCE(SUM(CASE WHEN status IN ('Confirmed', 'Checked In', 'Checked Out') THEN (room_subtotal - discount_amount) ELSE 0 END), 0) as room_revenue
       FROM reservations
       WHERE check_in BETWEEN ? AND ? OR date(created_at) BETWEEN ? AND ?`
    )
    .get(startDate, endDate, startDate, endDate) as any;

  const paidRevenue = (
    db
      .prepare(
        `SELECT
          COALESCE(SUM(CASE WHEN type IN ('Payment', 'Deposit', 'Restaurant', 'Service') AND status = 'Completed' THEN amount ELSE 0 END), 0) -
          COALESCE(SUM(CASE WHEN type = 'Refund' AND status = 'Completed' THEN amount ELSE 0 END), 0) as net
         FROM payments WHERE date(created_at) BETWEEN ? AND ?`
      )
      .get(startDate, endDate) as { net: number }
  ).net;

  const totalCapacityNights = Math.max(1, totalRooms * rangeDays);
  const occupancyPct = Math.min(100, Math.round((Number(resAgg.sold_nights || 0) / totalCapacityNights) * 1000) / 10);
  const cancellationRate =
    resAgg.total_bookings > 0
      ? Math.round((Number(resAgg.cancelled || 0) / Number(resAgg.total_bookings)) * 1000) / 10
      : 0;
  const adr =
    resAgg.sold_nights > 0 ? Math.round(Number(resAgg.room_revenue || 0) / Number(resAgg.sold_nights)) : 0;
  const revpar = Math.round(Number(resAgg.room_revenue || 0) / totalCapacityNights);

  const roomPerformance = db
    .prepare(
      `SELECT rt.id, rt.name, rt.base_price,
              (SELECT COUNT(*) FROM rooms rm WHERE rm.room_type_id = rt.id) as units,
              COUNT(r.id) as bookings,
              COALESCE(SUM(CASE WHEN r.status != 'Cancelled' THEN r.nights ELSE 0 END), 0) as nights_sold,
              COALESCE(SUM(CASE WHEN r.status != 'Cancelled' THEN r.total_amount ELSE 0 END), 0) as gross_revenue,
              COALESCE(SUM(r.paid_amount), 0) as collected_revenue
       FROM room_types rt
       LEFT JOIN reservations r ON r.room_type_id = rt.id AND (r.check_in BETWEEN ? AND ? OR date(r.created_at) BETWEEN ? AND ?)
       GROUP BY rt.id
       ORDER BY gross_revenue DESC`
    )
    .all(startDate, endDate, startDate, endDate);

  const guestStats = db
    .prepare(
      `SELECT
        COUNT(*) as total_guests,
        SUM(CASE WHEN vip_tier != 'Standard' THEN 1 ELSE 0 END) as vip_guests
       FROM guests`
    )
    .get();

  const nationalityBreakdown = db
    .prepare(
      `SELECT nationality, COUNT(*) as count FROM guests GROUP BY nationality ORDER BY count DESC LIMIT 8`
    )
    .all();

  const sourceBreakdown = db
    .prepare(
      `SELECT source, COUNT(*) as count, COALESCE(SUM(total_amount), 0) as value
       FROM reservations
       WHERE date(created_at) BETWEEN ? AND ?
       GROUP BY source ORDER BY count DESC`
    )
    .all(startDate, endDate);

  res.json({
    dateRange: { startDate, endDate, rangeDays },
    kpis: {
      occupancyPct,
      paidRevenue: Math.max(0, Number(paidRevenue || 0)),
      totalBookings: Number(resAgg.total_bookings || 0),
      checkedIn: Number(resAgg.checked_in || 0),
      checkedOut: Number(resAgg.checked_out || 0),
      cancelled: Number(resAgg.cancelled || 0),
      noShows: Number(resAgg.no_shows || 0),
      cancellationRate,
      adr,
      revpar,
    },
    roomPerformance,
    guestStats,
    nationalityBreakdown,
    sourceBreakdown,
  });
});

// ==================== CMS & MEDIA GALLERY ====================
businessRouter.get('/cms', requirePermission('cms.manage'), (_req, res) => {
  const db = getDb();
  const rows = db.prepare(`SELECT * FROM cms_content`).all() as any[];
  const sections: Record<string, any> = {};
  for (const r of rows) {
    sections[r.section_key] = {
      draft: JSON.parse(r.draft_json || '{}'),
      published: JSON.parse(r.published_json || '{}'),
      hasUnpublishedChanges: r.draft_json !== r.published_json,
      updated_at: r.updated_at,
      published_at: r.published_at,
    };
  }
  res.json({ sections });
});

businessRouter.put('/cms/:sectionKey', requirePermission('cms.manage'), (req, res) => {
  const db = getDb();
  const key = String(req.params.sectionKey);
  const { content, publish = false } = req.body ?? {};
  const json = JSON.stringify(content ?? {});

  const exists = db.prepare(`SELECT section_key FROM cms_content WHERE section_key = ?`).get(key);
  if (!exists) {
    db.prepare(
      `INSERT INTO cms_content (section_key, draft_json, published_json, updated_by)
       VALUES (?, ?, ?, ?)`
    ).run(key, json, publish ? json : '{}', req.user!.id);
  } else if (publish) {
    db.prepare(
      `UPDATE cms_content SET draft_json = ?, published_json = ?, updated_by = ?, updated_at = datetime('now'), published_at = datetime('now') WHERE section_key = ?`
    ).run(json, json, req.user!.id, key);
  } else {
    db.prepare(
      `UPDATE cms_content SET draft_json = ?, updated_by = ?, updated_at = datetime('now') WHERE section_key = ?`
    ).run(json, req.user!.id, key);
  }

  logActivity({
    user: req.user,
    action: publish ? 'CMS_PUBLISHED' : 'CMS_DRAFT_SAVED',
    entityType: 'cms',
    entityId: key,
    details: `${publish ? 'Published' : 'Saved draft for'} website section "${key}"`,
    ip: req.ip,
  });

  res.json({ ok: true, published: Boolean(publish) });
});

businessRouter.post('/cms/publish-all', requirePermission('cms.manage'), (req, res) => {
  const db = getDb();
  db.prepare(
    `UPDATE cms_content SET published_json = draft_json, updated_by = ?, published_at = datetime('now')`
  ).run(req.user!.id);
  logActivity({
    user: req.user,
    action: 'CMS_PUBLISHED_ALL',
    entityType: 'cms',
    entityId: 'all',
    details: 'Published all pending CMS changes to public website',
    ip: req.ip,
  });
  res.json({ ok: true });
});

businessRouter.get('/gallery', requirePermission('media.manage', 'cms.manage'), (_req, res) => {
  const db = getDb();
  const items = db.prepare(`SELECT * FROM gallery_items ORDER BY sort_order ASC, created_at DESC`).all();
  res.json({ items });
});

businessRouter.post('/gallery', requirePermission('media.manage'), (req, res) => {
  const db = getDb();
  const { title, src, category = 'Reception', object_position = '' } = req.body ?? {};
  if (!title || !src) {
    res.status(400).json({ error: 'Title and image URL are required.' });
    return;
  }
  const id = `gal-${Date.now()}`;
  db.prepare(
    `INSERT INTO gallery_items (id, src, title, category, object_position, sort_order, is_visible)
     VALUES (?, ?, ?, ?, ?, 0, 1)`
  ).run(id, String(src), String(title).trim(), String(category), String(object_position));
  res.status(201).json({ id });
});

businessRouter.patch('/gallery/:id', requirePermission('media.manage'), (req, res) => {
  const db = getDb();
  const id = String(req.params.id);
  const existing = db.prepare(`SELECT * FROM gallery_items WHERE id = ?`).get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Gallery item not found' });
    return;
  }
  const b = req.body ?? {};
  db.prepare(
    `UPDATE gallery_items SET title = ?, category = ?, is_visible = ?, object_position = ? WHERE id = ?`
  ).run(
    b.title ?? existing.title,
    b.category ?? existing.category,
    b.is_visible !== undefined ? (b.is_visible ? 1 : 0) : existing.is_visible,
    b.object_position ?? existing.object_position,
    id
  );
  res.json({ ok: true });
});

businessRouter.delete('/gallery/:id', requirePermission('media.manage'), (req, res) => {
  const db = getDb();
  db.prepare(`DELETE FROM gallery_items WHERE id = ?`).run(String(req.params.id));
  res.json({ ok: true });
});

businessRouter.post('/media/upload', requirePermission('media.manage', 'rooms.manage', 'cms.manage', 'promotions.manage'), (req, res) => {
  const { filename = 'image.jpg', dataUrl } = req.body ?? {};
  if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
    res.status(400).json({ error: 'Invalid image payload.' });
    return;
  }

  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/i);
  if (!match) {
    res.status(400).json({ error: 'Only PNG, JPEG, and WebP images are supported.' });
    return;
  }
  const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 8 * 1024 * 1024) {
    res.status(413).json({ error: 'Image size must be under 8 MB.' });
    return;
  }

  const uploadsDir = process.env.VERCEL
    ? path.join('/tmp', 'kingdom-luxury-uploads')
    : path.resolve(process.cwd(), 'public', 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  const safeBase = String(filename)
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 40);
  const outName = `${safeBase || 'upload'}_${crypto.randomBytes(4).toString('hex')}.${ext}`;
  fs.writeFileSync(path.join(uploadsDir, outName), buffer);

  const url = `/uploads/${outName}`;
  logActivity({
    user: req.user,
    action: 'MEDIA_UPLOADED',
    entityType: 'media',
    entityId: outName,
    details: `Uploaded ${url}`,
    ip: req.ip,
  });

  res.status(201).json({ url, filename: outName });
});

// ==================== STAFF & USERS ====================
businessRouter.get('/staff', requirePermission('staff.manage'), (_req, res) => {
  const db = getDb();
  const users = db
    .prepare(
      `SELECT id, full_name, email, phone, role, permissions_json, is_active, avatar_url, last_login_at, created_at
       FROM users ORDER BY id ASC`
    )
    .all()
    .map((u: any) => ({
      ...u,
      permissions: JSON.parse(u.permissions_json || '[]'),
      is_active: Boolean(u.is_active),
    }));

  res.json({ users, allPermissions: ALL_PERMISSIONS, roleDefaults: ROLE_DEFAULT_PERMISSIONS });
});

businessRouter.post('/staff', requirePermission('staff.manage'), (req, res) => {
  const db = getDb();
  const { full_name, email, phone = '', password, role = 'receptionist', permissions } = req.body ?? {};
  if (!full_name || !email || !password || String(password).length < 6) {
    res.status(400).json({ error: 'Name, email, and password (min 6 chars) are required.' });
    return;
  }

  const resolvedPerms =
    Array.isArray(permissions) && permissions.length > 0
      ? permissions
      : ROLE_DEFAULT_PERMISSIONS[(role as StaffRole) in ROLE_DEFAULT_PERMISSIONS ? (role as StaffRole) : 'custom'];

  try {
    const info = db
      .prepare(
        `INSERT INTO users (full_name, email, phone, password_hash, role, permissions_json, is_active)
         VALUES (?, ?, ?, ?, ?, ?, 1)`
      )
      .run(
        String(full_name).trim(),
        String(email).trim().toLowerCase(),
        String(phone).trim(),
        hashPassword(String(password)),
        String(role),
        JSON.stringify(resolvedPerms)
      );

    logActivity({
      user: req.user,
      action: 'STAFF_CREATED',
      entityType: 'user',
      entityId: String(info.lastInsertRowid),
      details: `Created ${full_name} (${role})`,
      ip: req.ip,
    });
    res.status(201).json({ id: Number(info.lastInsertRowid) });
  } catch (err: any) {
    res.status(409).json({ error: err?.message?.includes('UNIQUE') ? 'An account with this email already exists.' : 'Failed to create staff account.' });
  }
});

businessRouter.put('/staff/:id', requirePermission('staff.manage'), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const existing = db.prepare(`SELECT * FROM users WHERE id = ?`).get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Staff member not found' });
    return;
  }
  const b = req.body ?? {};
  if (id === req.user!.id && b.is_active === false) {
    res.status(400).json({ error: 'You cannot deactivate your own active session account.' });
    return;
  }

  const nextRole = b.role ?? existing.role;
  const nextPerms =
    b.permissions !== undefined
      ? JSON.stringify(b.permissions)
      : b.role && b.role !== existing.role
      ? JSON.stringify(
          ROLE_DEFAULT_PERMISSIONS[
            (nextRole as StaffRole) in ROLE_DEFAULT_PERMISSIONS ? (nextRole as StaffRole) : 'custom'
          ]
        )
      : existing.permissions_json;

  const nextHash = b.password && String(b.password).length >= 6 ? hashPassword(String(b.password)) : existing.password_hash;

  db.prepare(
    `UPDATE users
     SET full_name = ?, email = ?, phone = ?, password_hash = ?, role = ?, permissions_json = ?, is_active = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    b.full_name ?? existing.full_name,
    (b.email ?? existing.email).toLowerCase(),
    b.phone ?? existing.phone,
    nextHash,
    nextRole,
    nextPerms,
    b.is_active !== undefined ? (b.is_active ? 1 : 0) : existing.is_active,
    id
  );

  if (b.is_active === false) {
    db.prepare(`DELETE FROM sessions WHERE user_id = ?`).run(id);
  }

  logActivity({
    user: req.user,
    action: 'STAFF_UPDATED',
    entityType: 'user',
    entityId: id,
    details: `Updated ${b.full_name ?? existing.full_name} (role=${nextRole}, active=${b.is_active ?? existing.is_active})`,
    ip: req.ip,
  });

  res.json({ ok: true });
});

// ==================== NOTIFICATIONS, INQUIRIES & ACTIVITY LOGS ====================
businessRouter.get('/notifications', requirePermission('notifications.view'), (_req, res) => {
  const db = getDb();
  const notifications = db.prepare(`SELECT * FROM notifications ORDER BY created_at DESC LIMIT 60`).all();
  const inquiries = db.prepare(`SELECT * FROM inquiries ORDER BY created_at DESC LIMIT 40`).all();
  const unreadCount = (db.prepare(`SELECT COUNT(*) as c FROM notifications WHERE is_read = 0`).get() as { c: number }).c;
  res.json({ notifications, inquiries, unreadCount });
});

businessRouter.patch('/notifications/:id/read', requirePermission('notifications.view'), (req, res) => {
  const db = getDb();
  if (req.params.id === 'all') {
    db.prepare(`UPDATE notifications SET is_read = 1`).run();
  } else {
    db.prepare(`UPDATE notifications SET is_read = 1 WHERE id = ?`).run(Number(req.params.id));
  }
  res.json({ ok: true });
});

businessRouter.patch('/inquiries/:id', requirePermission('notifications.view'), (req, res) => {
  const db = getDb();
  db.prepare(`UPDATE inquiries SET status = ? WHERE id = ?`).run(String(req.body?.status || 'Resolved'), Number(req.params.id));
  res.json({ ok: true });
});

businessRouter.get('/activity-logs', requirePermission('logs.view'), (req, res) => {
  const db = getDb();
  const { search = '', entityType = '' } = req.query;
  let sql = `SELECT * FROM activity_logs WHERE 1=1`;
  const params: any[] = [];
  if (search) {
    const q = `%${String(search).trim()}%`;
    sql += ` AND (user_name LIKE ? OR action LIKE ? OR details LIKE ?)`;
    params.push(q, q, q);
  }
  if (entityType && entityType !== 'All') {
    sql += ` AND entity_type = ?`;
    params.push(String(entityType));
  }
  sql += ` ORDER BY created_at DESC LIMIT 150`;
  const logs = db.prepare(sql).all(...params);
  res.json({ logs });
});

// ==================== HOTEL SETTINGS ====================
businessRouter.get('/settings', requirePermission('dashboard.view'), (_req, res) => {
  const db = getDb();
  const settings = getHotelSettings();
  const offeredServices = db
    .prepare(`SELECT code, name, is_offered, is_enabled FROM hotel_services`)
    .all();
  res.json({ settings, offeredServices });
});

businessRouter.put('/settings', requirePermission('settings.manage'), (req, res) => {
  const db = getDb();
  const current = getHotelSettings();
  const next = { ...current, ...(req.body ?? {}) };
  db.prepare(
    `INSERT INTO hotel_settings (key, value_json, updated_at)
     VALUES ('general', ?, datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = datetime('now')`
  ).run(JSON.stringify(next));

  logActivity({
    user: req.user,
    action: 'SETTINGS_UPDATED',
    entityType: 'settings',
    entityId: 'general',
    details: `Updated hotel settings (currency=${next.currency}, timezone=${next.timezone})`,
    ip: req.ip,
  });

  createNotification({
    type: 'system',
    severity: 'info',
    title: 'Hotel Settings Updated',
    message: `Configuration updated by ${req.user!.full_name}.`,
    linkModule: 'settings',
  });

  res.json({ ok: true, settings: next });
});
