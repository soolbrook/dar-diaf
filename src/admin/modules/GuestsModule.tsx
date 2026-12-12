import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Plus, Search, Shield, Crown, Eye } from 'lucide-react';
import { adminFetch, formatCurrency } from '../api';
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

export function GuestsModule({
  currency,
  canManage,
}: {
  currency: string;
  canManage: boolean;
}) {
  const [guests, setGuests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [vipFilter, setVipFilter] = useState('All');
  const [profile, setProfile] = useState<any>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<any>(null);
  const [feedback, setFeedback] = useState('');

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    nationality: 'Algerian',
    id_type: 'National ID',
    id_number: '',
    vip_tier: 'Standard',
    preferences: '',
    special_requests: '',
    internal_notes: '',
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set('search', search.trim());
      if (vipFilter !== 'All') qs.set('vip', vipFilter);
      const data = await adminFetch(`/guests?${qs.toString()}`);
      setGuests(data.guests || []);
    } finally {
      setLoading(false);
    }
  }, [search, vipFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const openProfile = async (id: number) => {
    const data = await adminFetch(`/guests/${id}`);
    setProfile(data);
  };

  const openEditor = (guest?: any) => {
    if (guest) {
      setEditingGuest(guest);
      setForm({
        full_name: guest.full_name || '',
        email: guest.email || '',
        phone: guest.phone || '',
        nationality: guest.nationality || 'Algerian',
        id_type: guest.id_type || 'National ID',
        id_number: guest.canViewSensitive ? guest.id_number || '' : '',
        vip_tier: guest.vip_tier || 'Standard',
        preferences: guest.preferences || '',
        special_requests: guest.special_requests || '',
        internal_notes: guest.internal_notes || '',
      });
    } else {
      setEditingGuest(null);
      setForm({
        full_name: '',
        email: '',
        phone: '',
        nationality: 'Algerian',
        id_type: 'National ID',
        id_number: '',
        vip_tier: 'Standard',
        preferences: '',
        special_requests: '',
        internal_notes: '',
      });
    }
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (editingGuest) {
      await adminFetch(`/guests/${editingGuest.id}`, { method: 'PUT', body: JSON.stringify(form) });
      setFeedback(`Updated guest profile for ${form.full_name}.`);
      if (profile?.guest?.id === editingGuest.id) openProfile(editingGuest.id);
    } else {
      await adminFetch('/guests', { method: 'POST', body: JSON.stringify(form) });
      setFeedback(`Created guest profile for ${form.full_name}.`);
    }
    setModalOpen(false);
    load();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Guest Relationship Management"
        title="Guests Database (CRM)"
        subtitle="Unified guest profiles, reservation history, lifetime spend, VIP recognition, and protected ID records."
        actions={
          canManage && (
            <button type="button" onClick={() => openEditor()} className={BTN_PRIMARY}>
              <Plus className="h-4 w-4" />
              <span>Add Guest</span>
            </button>
          )
        }
      />

      {feedback && (
        <div className="px-4 py-3 rounded-[4px] bg-emerald-50 border border-emerald-300 text-sm text-emerald-800">
          {feedback}
        </div>
      )}

      <Card className="p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="h-4 w-4 text-[#525E5B] absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, phone, email, or nationality..."
            className={`${INPUT_CLS} ps-9`}
          />
        </div>
        <select value={vipFilter} onChange={(e) => setVipFilter(e.target.value)} className={`${INPUT_CLS} !w-auto`}>
          <option value="All">All Guest Tiers</option>
          <option value="Standard">Standard</option>
          <option value="VIP">VIP</option>
          <option value="Royal">Royal</option>
        </select>
      </Card>

      <Card className="overflow-hidden">
        {loading ? (
          <LoadingState />
        ) : guests.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No guest profiles yet"
              description="Guest profiles are automatically created when reservations are booked online or added manually."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#EFE9DA]/75 border-b border-[#0F1B1B]/15 text-[11px] uppercase tracking-[0.1em] text-[#525E5B]">
                <tr>
                  <th className="px-4 py-3 text-start">Guest</th>
                  <th className="px-4 py-3 text-start">Contact</th>
                  <th className="px-4 py-3 text-start">Nationality</th>
                  <th className="px-4 py-3 text-center">Tier</th>
                  <th className="px-4 py-3 text-end">Stays</th>
                  <th className="px-4 py-3 text-end">Total Spent</th>
                  <th className="px-4 py-3 text-end">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0F1B1B]/10">
                {guests.map((g) => (
                  <tr key={g.id} className="hover:bg-[#EFE9DA]/80">
                    <td className="px-4 py-3.5 font-medium text-[#0F1B1B] flex items-center gap-2">
                      {g.vip_tier !== 'Standard' && <Crown className="h-3.5 w-3.5 text-[#8A6B38]" />}
                      <span>{g.full_name}</span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#525E5B]">
                      <div dir="ltr">{g.phone || '—'}</div>
                      <div dir="ltr" className="text-[#525E5B]">{g.email || '—'}</div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#243633]">{g.nationality}</td>
                    <td className="px-4 py-3.5 text-center"><StatusBadge label={g.vip_tier} /></td>
                    <td className="px-4 py-3.5 text-end tabular-nums text-[#243633]">{g.stays_count || 0}</td>
                    <td dir="ltr" className="px-4 py-3.5 text-end tabular-nums font-medium text-[#8A6B38]">
                      {formatCurrency(g.total_spent || 0, currency)}
                    </td>
                    <td className="px-4 py-3.5 text-end">
                      <button
                        type="button"
                        onClick={() => openProfile(g.id)}
                        className={BTN_SECONDARY}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Open</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Full Guest Profile Modal */}
      <AdminModal
        open={Boolean(profile)}
        title={profile?.guest?.full_name || 'Guest Profile'}
        subtitle={profile?.guest ? `${profile.guest.nationality} · ${profile.guest.vip_tier} Guest` : ''}
        onClose={() => setProfile(null)}
        maxWidth="max-w-3xl"
      >
        {profile && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded bg-[#EFE9DA]/75 border border-[#0F1B1B]/15 text-xs space-y-1">
                <p className="text-[#8A6B38] uppercase tracking-wider font-semibold">Contact</p>
                <p dir="ltr" className="text-[#0F1B1B]">{profile.guest.email || '—'}</p>
                <p dir="ltr" className="text-[#525E5B]">{profile.guest.phone || '—'}</p>
              </div>
              <div className="p-4 rounded bg-[#EFE9DA]/75 border border-[#0F1B1B]/15 text-xs space-y-1">
                <p className="text-[#8A6B38] uppercase tracking-wider font-semibold flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5" /> Identification
                </p>
                <p className="text-[#0F1B1B]">{profile.guest.id_type}</p>
                <p dir="ltr" className="font-mono text-[#525E5B]">{profile.guest.id_number || 'Not recorded'}</p>
              </div>
              <div className="p-4 rounded bg-[#EFE9DA]/75 border border-[#9A7640]/35 text-xs space-y-1">
                <p className="text-[#8A6B38] uppercase tracking-wider font-semibold">Lifetime Value</p>
                <p dir="ltr" className="font-serif text-2xl text-[#8A6B38] tabular-nums">
                  {formatCurrency(profile.guest.total_spent || 0, currency)}
                </p>
                <p className="text-[#525E5B]">{profile.reservations?.length || 0} reservation(s)</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded bg-[#EFE9DA]/75 border border-[#0F1B1B]/15">
                <p className="text-[#8A6B38] uppercase tracking-wider font-semibold mb-1.5">Preferences &amp; Requests</p>
                <p className="text-[#243633]">{profile.guest.preferences || 'No saved preferences.'}</p>
                {profile.guest.special_requests && (
                  <p className="text-[#525E5B] mt-2">Special: {profile.guest.special_requests}</p>
                )}
              </div>
              <div className="p-4 rounded bg-[#EFE9DA]/75 border border-[#0F1B1B]/15">
                <p className="text-[#8A6B38] uppercase tracking-wider font-semibold mb-1.5">Internal Staff Notes</p>
                <p className="text-[#243633]">{profile.guest.internal_notes || 'No internal notes.'}</p>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8A6B38] mb-3">
                Reservation History
              </h3>
              {(profile.reservations || []).length === 0 ? (
                <p className="text-xs text-[#525E5B]">No stays recorded yet.</p>
              ) : (
                <div className="space-y-2">
                  {profile.reservations.map((r: any) => (
                    <div
                      key={r.id}
                      className="flex flex-wrap items-center justify-between gap-2 p-3 rounded bg-[#EFE9DA]/75 border border-[#0F1B1B]/12 text-xs"
                    >
                      <div>
                        <span className="font-mono text-[#8A6B38] me-2">{r.reference}</span>
                        <span className="text-[#0F1B1B] font-medium">{r.room_type_name}</span>
                        {r.room_number && <span className="text-[#525E5B]"> · Room {r.room_number}</span>}
                        <p dir="ltr" className="text-[#525E5B] mt-0.5">{r.check_in} → {r.check_out}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span dir="ltr" className="text-[#0F1B1B] tabular-nums">{formatCurrency(r.total_amount, currency)}</span>
                        <StatusBadge label={r.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {canManage && (
              <div className="flex justify-end pt-3 border-t border-[#0F1B1B]/15">
                <button
                  type="button"
                  onClick={() => openEditor(profile.guest)}
                  className={BTN_PRIMARY}
                >
                  Edit Guest Profile
                </button>
              </div>
            )}
          </div>
        )}
      </AdminModal>

      {/* Add / Edit Guest Modal */}
      <AdminModal
        open={modalOpen}
        title={editingGuest ? 'Edit Guest Profile' : 'Add New Guest'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLS}>Full Name *</label>
              <input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className={INPUT_CLS} />
            </div>
            <div>
              <label className={LABEL_CLS}>VIP Tier</label>
              <select value={form.vip_tier} onChange={(e) => setForm({ ...form, vip_tier: e.target.value })} className={INPUT_CLS}>
                <option value="Standard">Standard</option>
                <option value="VIP">VIP</option>
                <option value="Royal">Royal</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Phone</label>
              <input dir="ltr" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={INPUT_CLS} />
            </div>
            <div>
              <label className={LABEL_CLS}>Email</label>
              <input type="email" dir="ltr" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={INPUT_CLS} />
            </div>
            <div>
              <label className={LABEL_CLS}>Nationality</label>
              <input value={form.nationality} onChange={(e) => setForm({ ...form, nationality: e.target.value })} className={INPUT_CLS} />
            </div>
            <div>
              <label className={LABEL_CLS}>ID Document Type</label>
              <select value={form.id_type} onChange={(e) => setForm({ ...form, id_type: e.target.value })} className={INPUT_CLS}>
                <option value="National ID">National ID (CNI)</option>
                <option value="Passport">Passport</option>
                <option value="Driver License">Driver License</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={LABEL_CLS}>Passport / ID Number (Restricted Access)</label>
              <input dir="ltr" value={form.id_number} onChange={(e) => setForm({ ...form, id_number: e.target.value })} className={INPUT_CLS} />
            </div>
            <div className="sm:col-span-2">
              <label className={LABEL_CLS}>Guest Preferences</label>
              <input value={form.preferences} onChange={(e) => setForm({ ...form, preferences: e.target.value })} placeholder="High floor, hypoallergenic pillows, quiet wing..." className={INPUT_CLS} />
            </div>
            <div className="sm:col-span-2">
              <label className={LABEL_CLS}>Internal Staff Notes</label>
              <textarea rows={2} value={form.internal_notes} onChange={(e) => setForm({ ...form, internal_notes: e.target.value })} className={INPUT_CLS} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[#0F1B1B]/15">
            <button type="button" onClick={() => setModalOpen(false)} className={BTN_SECONDARY}>Cancel</button>
            <button type="submit" className={BTN_PRIMARY}>Save Profile</button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
