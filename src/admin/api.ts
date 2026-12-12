export interface StaffUser {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  role: string;
  permissions: string[];
  is_active: boolean | number;
  avatar_url?: string;
  last_login_at?: string | null;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function adminFetch<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };
  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(`/api/admin${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });
  const text = await res.text();
  let data: any = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { error: text };
  }
  if (!res.ok) {
    throw new ApiError(data?.error || `Request failed (${res.status})`, res.status);
  }
  return data as T;
}

export function canDo(user: StaffUser | null, perm: string): boolean {
  if (!user) return false;
  if (user.role === 'super_admin') return true;
  return user.permissions.includes(perm);
}

export function formatCurrency(amount: number, currency = 'DZD'): string {
  const val = Math.round(Number(amount || 0)).toLocaleString('en-US');
  if (currency === 'USD') return `$${val}`;
  if (currency === 'EUR') return `€${val}`;
  return `${val} ${currency || 'DZD'}`;
}

export function downloadCsv(filename: string, headers: string[], rows: (string | number | null | undefined)[][]): void {
  const escape = (v: unknown) => {
    const s = String(v ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function printHtmlDocument(title: string, bodyHtml: string): void {
  const win = window.open('', '_blank', 'width=900,height=720');
  if (!win) return;
  win.document.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #0F1B1B; padding: 36px; max-width: 820px; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #D2B484; padding-bottom: 18px; margin-bottom: 24px; }
    .brand { font-family: Georgia, serif; font-size: 24px; color: #0F1B1B; margin: 0; }
    .sub { font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: #8A6F43; margin-top: 4px; }
    .meta { text-align: right; font-size: 12px; color: #555; line-height: 1.5; }
    table { width: 100%; border-collapse: collapse; margin-top: 18px; font-size: 13px; }
    th, td { padding: 10px 12px; border-bottom: 1px solid #e5e5e5; text-align: left; }
    th { background: #f8f6f2; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #555; }
    .total-row td { font-weight: 700; font-size: 15px; border-top: 2px solid #D2B484; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; font-size: 13px; }
    .box { background: #faf9f6; border: 1px solid #e7e1d5; border-radius: 6px; padding: 14px; }
    .label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.12em; color: #7a6b52; margin-bottom: 4px; }
    .footer { margin-top: 36px; padding-top: 14px; border-top: 1px solid #e5e5e5; font-size: 11px; color: #777; text-align: center; }
    @media print { body { padding: 16px; } }
  </style>
</head>
<body>
  ${bodyHtml}
  <div class="footer">Hotel Dar Diaf · Bouchaoui 3, Chéraga, Alger · Reception: 020 35 32 06</div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
  win.document.close();
}
