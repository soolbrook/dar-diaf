import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { getDb } from './db.ts';

export const SESSION_COOKIE_NAME = 'kl_admin_session';
const SESSION_TTL_HOURS = 24 * 7;

export type StaffRole =
  | 'super_admin'
  | 'hotel_manager'
  | 'receptionist'
  | 'reservation_manager'
  | 'housekeeping_staff'
  | 'accountant'
  | 'custom';

export const ALL_PERMISSIONS = [
  'dashboard.view',
  'reservations.view',
  'reservations.manage',
  'rooms.view',
  'rooms.manage',
  'pricing.manage',
  'guests.view',
  'guests.manage',
  'guests.view_sensitive',
  'checkin.manage',
  'housekeeping.view',
  'housekeeping.manage',
  'services.view',
  'services.manage',
  'restaurant.view',
  'restaurant.manage',
  'promotions.manage',
  'reviews.manage',
  'finance.view',
  'finance.manage',
  'reports.view',
  'staff.manage',
  'cms.manage',
  'media.manage',
  'notifications.view',
  'logs.view',
  'settings.manage',
] as const;

export type Permission = (typeof ALL_PERMISSIONS)[number];

export const ROLE_DEFAULT_PERMISSIONS: Record<StaffRole, Permission[]> = {
  super_admin: [...ALL_PERMISSIONS],
  hotel_manager: [
    'dashboard.view',
    'reservations.view',
    'reservations.manage',
    'rooms.view',
    'rooms.manage',
    'pricing.manage',
    'guests.view',
    'guests.manage',
    'guests.view_sensitive',
    'checkin.manage',
    'housekeeping.view',
    'housekeeping.manage',
    'services.view',
    'services.manage',
    'restaurant.view',
    'restaurant.manage',
    'promotions.manage',
    'reviews.manage',
    'finance.view',
    'finance.manage',
    'reports.view',
    'cms.manage',
    'media.manage',
    'notifications.view',
    'logs.view',
    'settings.manage',
  ],
  receptionist: [
    'dashboard.view',
    'reservations.view',
    'reservations.manage',
    'rooms.view',
    'guests.view',
    'guests.manage',
    'guests.view_sensitive',
    'checkin.manage',
    'housekeeping.view',
    'services.view',
    'services.manage',
    'restaurant.view',
    'finance.view',
    'finance.manage',
    'notifications.view',
  ],
  reservation_manager: [
    'dashboard.view',
    'reservations.view',
    'reservations.manage',
    'rooms.view',
    'pricing.manage',
    'guests.view',
    'guests.manage',
    'guests.view_sensitive',
    'promotions.manage',
    'reviews.manage',
    'reports.view',
    'notifications.view',
  ],
  housekeeping_staff: [
    'dashboard.view',
    'rooms.view',
    'housekeeping.view',
    'housekeeping.manage',
    'notifications.view',
  ],
  accountant: [
    'dashboard.view',
    'reservations.view',
    'guests.view',
    'finance.view',
    'finance.manage',
    'reports.view',
    'restaurant.view',
    'notifications.view',
    'logs.view',
  ],
  custom: ['dashboard.view', 'notifications.view'],
};

export interface AuthUser {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  role: StaffRole;
  permissions: Permission[];
  is_active: number;
  avatar_url: string;
  last_login_at: string | null;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function parseCookies(header?: string): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!header) return cookies;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    cookies[key] = val;
  }
  return cookies;
}

export function resolvePermissions(role: string, permissionsJson: string): Permission[] {
  if (role === 'super_admin') return [...ALL_PERMISSIONS];
  try {
    const parsed = JSON.parse(permissionsJson);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.filter((p): p is Permission =>
        (ALL_PERMISSIONS as readonly string[]).includes(p)
      );
    }
  } catch {
    // Fallback to role defaults
  }
  return ROLE_DEFAULT_PERMISSIONS[(role as StaffRole) in ROLE_DEFAULT_PERMISSIONS ? (role as StaffRole) : 'custom'];
}

export function createSession(userId: number, req: Request, res: Response): string {
  const db = getDb();
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_HOURS * 3600 * 1000).toISOString();

  db.prepare(
    `INSERT INTO sessions (token_hash, user_id, expires_at, ip_address, user_agent)
     VALUES (?, ?, ?, ?, ?)`
  ).run(tokenHash, userId, expiresAt, req.ip || '', String(req.headers['user-agent'] || '').slice(0, 200));

  db.prepare(`UPDATE users SET last_login_at = datetime('now') WHERE id = ?`).run(userId);

  const isProd = process.env.NODE_ENV === 'production';
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(rawToken)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL_HOURS * 3600}${isProd ? '; Secure' : ''}`
  );
  return rawToken;
}

export function destroySession(req: Request, res: Response): void {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[SESSION_COOKIE_NAME];
  if (token) {
    const db = getDb();
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashSessionToken(token));
  }
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`
  );
}

export function authenticateRequest(req: Request): AuthUser | null {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) return null;

  const db = getDb();
  const row = db
    .prepare(
      `SELECT u.id, u.full_name, u.email, u.phone, u.role, u.permissions_json, u.is_active, u.avatar_url, u.last_login_at, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`
    )
    .get(hashSessionToken(token)) as
    | {
        id: number;
        full_name: string;
        email: string;
        phone: string;
        role: string;
        permissions_json: string;
        is_active: number;
        avatar_url: string;
        last_login_at: string | null;
        expires_at: string;
      }
    | undefined;

  if (!row) return null;
  if (!row.is_active || new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashSessionToken(token));
    return null;
  }

  return {
    id: row.id,
    full_name: row.full_name,
    email: row.email,
    phone: row.phone,
    role: row.role as StaffRole,
    permissions: resolvePermissions(row.role, row.permissions_json),
    is_active: row.is_active,
    avatar_url: row.avatar_url,
    last_login_at: row.last_login_at,
  };
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const user = authenticateRequest(req);
  if (!user) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  req.user = user;
  next();
}

export function requirePermission(...required: Permission[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const user = req.user ?? authenticateRequest(req);
    if (!user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    req.user = user;
    if (user.role === 'super_admin') {
      next();
      return;
    }
    const allowed = required.some((perm) => user.permissions.includes(perm));
    if (!allowed) {
      res.status(403).json({ error: 'Insufficient permissions for this action' });
      return;
    }
    next();
  };
}

export function hasPermission(user: AuthUser | undefined, perm: Permission): boolean {
  if (!user) return false;
  if (user.role === 'super_admin') return true;
  return user.permissions.includes(perm);
}

export function logActivity(params: {
  user?: AuthUser | null;
  action: string;
  entityType?: string;
  entityId?: string | number;
  details?: string;
  ip?: string;
}): void {
  try {
    const db = getDb();
    db.prepare(
      `INSERT INTO activity_logs (user_id, user_name, user_role, action, entity_type, entity_id, details, ip_address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      params.user?.id ?? null,
      params.user?.full_name ?? 'Public Website',
      params.user?.role ?? 'guest',
      params.action,
      params.entityType ?? '',
      String(params.entityId ?? ''),
      params.details ?? '',
      params.ip ?? ''
    );
  } catch (err) {
    console.error('[activity_logs] insert failed:', err);
  }
}

export function createNotification(params: {
  type: string;
  severity?: 'info' | 'warning' | 'success' | 'danger';
  title: string;
  message: string;
  linkModule?: string;
}): void {
  try {
    const db = getDb();
    db.prepare(
      `INSERT INTO notifications (type, severity, title, message, link_module)
       VALUES (?, ?, ?, ?, ?)`
    ).run(
      params.type,
      params.severity ?? 'info',
      params.title,
      params.message,
      params.linkModule ?? 'dashboard'
    );
  } catch (err) {
    console.error('[notifications] insert failed:', err);
  }
}
