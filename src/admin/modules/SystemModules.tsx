import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Plus, Shield, Bell, CheckCheck, Search, Save, Edit3 } from 'lucide-react';
import { adminFetch } from '../api';
import {
  AdminModal,
  BTN_PRIMARY,
  BTN_SECONDARY,
  Card,
  EmptyState,
  INPUT_CLS,
  LABEL_CLS,
  LoadingState,
  PageHeader,
  StatusBadge,
} from '../components/AdminUI';

const ROLES = [
  { value: 'super_admin', label: 'Super Admin' },
  { value: 'hotel_manager', label: 'Hotel Manager' },
  { value: 'receptionist', label: 'Receptionist' },
  { value: 'reservation_manager', label: 'Reservation Manager' },
  { value: 'housekeeping_staff', label: 'Housekeeping Staff' },
  { value: 'accountant', label: 'Accountant' },
  { value: 'custom', label: 'Custom Role' },
];

export function StaffModule() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    role: 'receptionist',
    permissions: [] as string[],
    is_active: true,
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch('/staff');
      setData(res);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openEditor = (u?: any) => {
    setError('');
    if (u) {
      setEditing(u);
      setForm({
        full_name: u.full_name,
        email: u.email,
        phone: u.phone || '',
        password: '',
        role: u.role,
        permissions: u.permissions || [],
        is_active: Boolean(u.is_active),
      });
    } else {
      setEditing(null);
      setForm({
        full_name: '',
        email: '',
        phone: '',
        password: '',
        role: 'receptionist',
        permissions: data?.roleDefaults?.receptionist || [],
        is_active: true,
      });
    }
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (editing) {
        await adminFetch(`/staff/${editing.id}`, { method: 'PUT', body: JSON.stringify(form) });
        setFeedback(`Updated staff account ${form.full_name}.`);
      } else {
        await adminFetch('/staff', { method: 'POST', body: JSON.stringify(form) });
        setFeedback(`Created staff account ${form.full_name}.`);
      }
      setModalOpen(false);
      load();
    } catch (err: any) {
      setError(err?.message || 'Failed to save staff member');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Access Control (RBAC)"
        title="Staff & User Management"
        subtitle="Manage hotel staff accounts, roles, account activation, and granular module permissions."
        actions={
          <button type="button" onClick={() => openEditor()} className={BTN_PRIMARY}>
            <Plus className="h-4 w-4" />
            <span>Add Staff Member</span>
          </button>
        }
      />

      {feedback && (
        <div className="px-4 py-3 rounded-[4px] bg-emerald-50 border border-emerald-300 text-sm text-emerald-800">{feedback}</div>
      )}

      {loading || !data ? (
        <LoadingState />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#EFE9DA]/75 border-b border-[#0F1B1B]/15 text-[11px] uppercase tracking-[0.1em] text-[#525E5B]">
                <tr>
                  <th className="px-4 py-3 text-start">Staff Member</th>
                  <th className="px-4 py-3 text-start">Role</th>
                  <th className="px-4 py-3 text-center">Permissions</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-start">Last Login</th>
                  <th className="px-4 py-3 text-end">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0F1B1B]/10">
                {(data.users || []).map((u: any) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#0F1B1B]">{u.full_name}</p>
                      <p dir="ltr" className="text-xs text-[#525E5B]">{u.email}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#8A6B38] uppercase tracking-wider font-medium">
                      {u.role.replace(/_/g, ' ')}
                    </td>
                    <td className="px-4 py-3.5 text-center text-xs text-[#525E5B]">
                      {u.role === 'super_admin' ? 'All Access' : `${u.permissions?.length || 0} perms`}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <StatusBadge label={u.is_active ? 'Active' : 'Inactive'} />
                    </td>
                    <td dir="ltr" className="px-4 py-3.5 text-xs text-[#525E5B] tabular-nums">
                      {u.last_login_at ? String(u.last_login_at).slice(0, 16) : 'Never'}
                    </td>
                    <td className="px-4 py-3.5 text-end">
                      <button type="button" onClick={() => openEditor(u)} className={BTN_SECONDARY}>
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <AdminModal
        open={modalOpen}
        title={editing ? `Edit ${editing.full_name}` : 'Create Staff Account'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {error && (
            <div className="px-4 py-2.5 rounded bg-rose-50 border border-rose-300 text-xs text-rose-700">{error}</div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLS}>Full Name *</label>
              <input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className={INPUT_CLS} />
            </div>
            <div>
              <label className={LABEL_CLS}>Email *</label>
              <input required type="email" dir="ltr" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={INPUT_CLS} />
            </div>
            <div>
              <label className={LABEL_CLS}>Phone</label>
              <input dir="ltr" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={INPUT_CLS} />
            </div>
            <div>
              <label className={LABEL_CLS}>Role</label>
              <select
                value={form.role}
                onChange={(e) => {
                  const role = e.target.value;
                  setForm({
                    ...form,
                    role,
                    permissions: data?.roleDefaults?.[role] || form.permissions,
                  });
                }}
                className={INPUT_CLS}
              >
                {ROLES.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={LABEL_CLS}>{editing ? 'New Password (leave blank to keep current)' : 'Password (min 6 chars) *'}</label>
              <input
                type="password"
                required={!editing}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-[#243633]">
            <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="accent-[#D2B484]" />
            <span>Account Active</span>
          </label>

          {form.role !== 'super_admin' && (
            <div>
              <label className={LABEL_CLS}>
                <Shield className="inline h-3.5 w-3.5 me-1 text-[#8A6B38]" />
                Granular Module Permissions
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto p-3 rounded bg-[#EFE9DA]/75 border border-[#0F1B1B]/15">
                {(data?.allPermissions || []).map((perm: string) => {
                  const checked = form.permissions.includes(perm);
                  return (
                    <label key={perm} className="flex items-center gap-2 text-[11px] text-[#243633]">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setForm((f) => ({
                            ...f,
                            permissions: checked
                              ? f.permissions.filter((p) => p !== perm)
                              : [...f.permissions, perm],
                          }))
                        }
                        className="accent-[#D2B484]"
                      />
                      <span className="truncate">{perm}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-[#0F1B1B]/15">
            <button type="button" onClick={() => setModalOpen(false)} className={BTN_SECONDARY}>Cancel</button>
            <button type="submit" className={BTN_PRIMARY}>Save Staff Member</button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}

export function NotificationsModule({ onUnreadChange }: { onUnreadChange?: () => void }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch('/notifications');
      setData(res);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const markRead = async (id: string | number) => {
    await adminFetch(`/notifications/${id}/read`, { method: 'PATCH' });
    load();
    onUnreadChange?.();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operational Alerts"
        title="Notifications & Concierge Inquiries"
        subtitle="Real-time alerts for website bookings, cancellations, housekeeping turnover, and guest inquiries."
        actions={
          <button type="button" onClick={() => markRead('all')} className={BTN_SECONDARY}>
            <CheckCheck className="h-3.5 w-3.5" />
            <span>Mark All Read</span>
          </button>
        }
      />

      {loading || !data ? (
        <LoadingState />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6 space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-[#0F1B1B]/15">
              <Bell className="h-4 w-4 text-[#8A6B38]" />
              <h2 className="font-serif text-xl text-[#0F1B1B]">System Alerts ({data.notifications?.length || 0})</h2>
            </div>
            {(data.notifications || []).length === 0 ? (
              <EmptyState title="All caught up" description="No system alerts recorded yet." />
            ) : (
              data.notifications.map((n: any) => (
                <div
                  key={n.id}
                  className={`p-3.5 rounded border text-xs flex items-start justify-between gap-3 ${
                    n.is_read ? 'bg-[#EFE9DA]/75 border-[#0F1B1B]/12 opacity-75' : 'bg-[#171510] border-[#9A7640]/40'
                  }`}
                >
                  <div>
                    <p className="font-semibold text-[#0F1B1B]">{n.title}</p>
                    <p className="text-[#525E5B] mt-0.5">{n.message}</p>
                    <p className="text-[10px] text-[#525E5B] mt-1">{String(n.created_at).slice(0, 16)}</p>
                  </div>
                  {!n.is_read && (
                    <button type="button" onClick={() => markRead(n.id)} className="text-[11px] text-[#8A6B38] hover:underline shrink-0">
                      Mark read
                    </button>
                  )}
                </div>
              ))
            )}
          </Card>

          <Card className="p-6 space-y-3">
            <h2 className="font-serif text-xl text-[#0F1B1B] pb-2 border-b border-[#0F1B1B]/15">
              Website Contact Inquiries ({data.inquiries?.length || 0})
            </h2>
            {(data.inquiries || []).length === 0 ? (
              <EmptyState title="No website inquiries" description="Messages submitted through the public website concierge form appear here." />
            ) : (
              data.inquiries.map((inq: any) => (
                <div key={inq.id} className="p-4 rounded bg-[#EFE9DA]/75 border border-[#0F1B1B]/15 text-xs space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#0F1B1B]">{inq.full_name}</span>
                    <StatusBadge label={inq.status} />
                  </div>
                  <p dir="ltr" className="text-[#8A6B38]">{inq.email}</p>
                  {inq.subject && <p className="font-medium text-[#243633]">{inq.subject}</p>}
                  <p className="text-[#525E5B]">{inq.message}</p>
                  {inq.status !== 'Resolved' && (
                    <button
                      type="button"
                      onClick={async () => {
                        await adminFetch(`/inquiries/${inq.id}`, { method: 'PATCH', body: JSON.stringify({ status: 'Resolved' }) });
                        load();
                      }}
                      className="text-[#8A6B38] hover:underline pt-1"
                    >
                      Mark Resolved
                    </button>
                  )}
                </div>
              ))
            )}
          </Card>
        </div>
      )}
    </div>
  );
}

export function ActivityLogsModule() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
      const res = await adminFetch(`/activity-logs${qs}`);
      setLogs(res.logs || []);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Security & Accountability"
        title="Activity Audit Logs"
        subtitle="Chronological server-side audit trail of staff logins, reservations, financial records, and configuration changes."
      />
      <Card className="p-4">
        <div className="relative max-w-md">
          <Search className="h-4 w-4 text-[#525E5B] absolute start-3 top-1/2 -translate-y-1/2" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by staff, action, or details..." className={`${INPUT_CLS} ps-9`} />
        </div>
      </Card>
      <Card className="overflow-hidden">
        {loading ? (
          <LoadingState />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#EFE9DA]/75 border-b border-[#0F1B1B]/15 text-[11px] uppercase tracking-[0.1em] text-[#525E5B]">
                <tr>
                  <th className="px-4 py-3 text-start">Timestamp</th>
                  <th className="px-4 py-3 text-start">Actor</th>
                  <th className="px-4 py-3 text-start">Action</th>
                  <th className="px-4 py-3 text-start">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0F1B1B]/10 text-xs">
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td dir="ltr" className="px-4 py-3 text-[#525E5B] tabular-nums whitespace-nowrap">{String(l.created_at).slice(0, 19)}</td>
                    <td className="px-4 py-3 text-[#0F1B1B] font-medium">
                      {l.user_name} <span className="text-[#525E5B]">({l.user_role})</span>
                    </td>
                    <td className="px-4 py-3 font-mono text-[#8A6B38]">{l.action}</td>
                    <td className="px-4 py-3 text-[#243633]">{l.details || `${l.entity_type} #${l.entity_id}`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

export function SettingsModule({ onSettingsSaved }: { onSettingsSaved: (settings: any) => void }) {
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    adminFetch('/settings')
      .then((res) => setSettings(res.settings))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const res = await adminFetch('/settings', { method: 'PUT', body: JSON.stringify(settings) });
    setSettings(res.settings);
    onSettingsSaved(res.settings);
    setFeedback('Hotel settings saved and synchronized with the public website.');
  };

  if (loading || !settings) return <LoadingState />;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Property Configuration"
        title="Hotel Settings"
        subtitle="Algeria regional defaults (Africa/Algiers, DZD), check-in/out policies, taxation, and website booking integration."
      />

      {feedback && (
        <div className="px-4 py-3 rounded-[4px] bg-emerald-50 border border-emerald-300 text-sm text-emerald-800">{feedback}</div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <Card className="p-6 space-y-4">
          <h2 className="font-serif text-xl text-[#0F1B1B] border-b border-[#0F1B1B]/15 pb-2">Property Identity &amp; Regional Defaults</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={LABEL_CLS}>Hotel Brand Name</label>
              <input value={settings.hotelName || ''} onChange={(e) => setSettings({ ...settings, hotelName: e.target.value })} className={INPUT_CLS} />
            </div>
            <div>
              <label className={LABEL_CLS}>Full Legal Name</label>
              <input value={settings.fullName || ''} onChange={(e) => setSettings({ ...settings, fullName: e.target.value })} className={INPUT_CLS} />
            </div>
            <div>
              <label className={LABEL_CLS}>Time Zone</label>
              <input dir="ltr" value={settings.timezone || 'Africa/Algiers'} onChange={(e) => setSettings({ ...settings, timezone: e.target.value })} className={INPUT_CLS} />
            </div>
            <div>
              <label className={LABEL_CLS}>Default Currency</label>
              <select value={settings.currency || 'DZD'} onChange={(e) => setSettings({ ...settings, currency: e.target.value })} className={INPUT_CLS}>
                <option value="DZD">DZD — Algerian Dinar</option>
                <option value="EUR">EUR — Euro (€)</option>
                <option value="USD">USD — US Dollar ($)</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Check-In Time</label>
              <input type="time" value={settings.checkInTime || '15:00'} onChange={(e) => setSettings({ ...settings, checkInTime: e.target.value })} className={INPUT_CLS} />
            </div>
            <div>
              <label className={LABEL_CLS}>Check-Out Time</label>
              <input type="time" value={settings.checkOutTime || '12:00'} onChange={(e) => setSettings({ ...settings, checkOutTime: e.target.value })} className={INPUT_CLS} />
            </div>
            <div>
              <label className={LABEL_CLS}>VAT / Hotel Tax (%)</label>
              <input type="number" min={0} max={35} value={settings.taxRatePercent ?? 9} onChange={(e) => setSettings({ ...settings, taxRatePercent: Number(e.target.value) })} className={INPUT_CLS} />
            </div>
            <div>
              <label className={LABEL_CLS}>Reception Phone</label>
              <input dir="ltr" value={settings.receptionPhone || ''} onChange={(e) => setSettings({ ...settings, receptionPhone: e.target.value })} className={INPUT_CLS} />
            </div>
            <div>
              <label className={LABEL_CLS}>Email</label>
              <input dir="ltr" value={settings.email || ''} onChange={(e) => setSettings({ ...settings, email: e.target.value })} className={INPUT_CLS} />
            </div>
          </div>
          <div>
            <label className={LABEL_CLS}>Address</label>
            <input value={settings.address || ''} onChange={(e) => setSettings({ ...settings, address: e.target.value })} className={INPUT_CLS} />
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="font-serif text-xl text-[#0F1B1B] border-b border-[#0F1B1B]/15 pb-2">Policies &amp; Website Integration</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLS}>Reservation Policy</label>
              <textarea rows={3} value={settings.reservationPolicy || ''} onChange={(e) => setSettings({ ...settings, reservationPolicy: e.target.value })} className={INPUT_CLS} />
            </div>
            <div>
              <label className={LABEL_CLS}>Cancellation Policy</label>
              <textarea rows={3} value={settings.cancellationPolicy || ''} onChange={(e) => setSettings({ ...settings, cancellationPolicy: e.target.value })} className={INPUT_CLS} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-[#243633]">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.websiteIntegration?.onlineBookingEnabled !== false}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    websiteIntegration: { ...settings.websiteIntegration, onlineBookingEnabled: e.target.checked },
                  })
                }
                className="accent-[#D2B484]"
              />
              <span>Enable public website online booking engine</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(settings.websiteIntegration?.autoConfirmWebsiteBookings)}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    websiteIntegration: { ...settings.websiteIntegration, autoConfirmWebsiteBookings: e.target.checked },
                  })
                }
                className="accent-[#D2B484]"
              />
              <span>Auto-confirm website bookings (otherwise Pending)</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.websiteIntegration?.showPromotionsOnWebsite !== false}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    websiteIntegration: { ...settings.websiteIntegration, showPromotionsOnWebsite: e.target.checked },
                  })
                }
                className="accent-[#D2B484]"
              />
              <span>Show active promotions on public website</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.emailNotifications?.onNewBooking !== false}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    emailNotifications: { ...settings.emailNotifications, onNewBooking: e.target.checked },
                  })
                }
                className="accent-[#D2B484]"
              />
              <span>Alert reception on every new website reservation</span>
            </label>
          </div>
        </Card>

        <div className="flex justify-end">
          <button type="submit" className={BTN_PRIMARY}>
            <Save className="h-4 w-4" />
            <span>Save Hotel Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
}
