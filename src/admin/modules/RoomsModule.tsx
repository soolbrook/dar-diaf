import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, Upload, Lock, Unlock, CalendarRange, BedDouble } from 'lucide-react';
import { adminFetch, formatCurrency, readFileAsDataUrl } from '../api';
import {
  AdminModal,
  BTN_DANGER,
  BTN_PRIMARY,
  BTN_SECONDARY,
  Card,
  INPUT_CLS,
  LABEL_CLS,
  LoadingState,
  PageHeader,
  StatusBadge,
} from '../components/AdminUI';

const ROOM_STATUSES = ['Available', 'Occupied', 'Cleaning', 'Maintenance', 'Out of Service'];

export function RoomsModule({
  currency,
  canManageRooms,
  canManagePricing,
}: {
  currency: string;
  canManageRooms: boolean;
  canManagePricing: boolean;
}) {
  const [tab, setTab] = useState<'inventory' | 'types' | 'pricing'>('inventory');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [floorFilter, setFloorFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  // Modals
  const [addRoomOpen, setAddRoomOpen] = useState(false);
  const [roomForm, setRoomForm] = useState({ room_number: '', floor: 1, room_type_id: '', notes: '' });

  const [editType, setEditType] = useState<any>(null);
  const [typeModalOpen, setTypeModalOpen] = useState(false);
  const [typeForm, setTypeForm] = useState({
    id: '',
    name: '',
    category_label: 'Suite',
    category: 'Suite',
    base_price: 25000,
    weekend_price: 29000,
    min_stay: 1,
    max_stay: 30,
    max_guests: 2,
    beds: '1 King Bed',
    size_sqm: 48,
    view_type: 'Bouchaoui 3 Avenue',
    short_description: '',
    full_description: '',
    amenitiesText: '',
    highlightsText: '',
    image: '',
    featured: false,
  });

  const [ruleOpen, setRuleOpen] = useState(false);
  const [ruleForm, setRuleForm] = useState({
    name: '',
    room_type_id: '',
    rule_type: 'seasonal',
    start_date: new Date().toISOString().slice(0, 10),
    end_date: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    price_override: '',
    discount_percent: '',
    min_stay: 1,
    max_stay: 30,
    notes: '',
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch('/rooms/overview');
      setData(res);
      setRoomForm((f) => ({ ...f, room_type_id: f.room_type_id || res.roomTypes?.[0]?.id || '' }));
    } catch (err: any) {
      setError(err?.message || 'Failed to load rooms');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatusUpdate = async (roomId: number, status: string) => {
    try {
      await adminFetch(`/rooms/${roomId}`, { method: 'PUT', body: JSON.stringify({ status }) });
      setFeedback(`Room status updated to ${status}.`);
      load();
    } catch (err: any) {
      setError(err?.message || 'Failed to update room status');
    }
  };

  const handleToggleBlock = async (room: any) => {
    try {
      await adminFetch(`/rooms/${room.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          is_blocked: !room.is_blocked,
          blocked_reason: !room.is_blocked ? 'Temporarily blocked by management' : '',
        }),
      });
      setFeedback(`Room ${room.room_number} ${room.is_blocked ? 'unblocked' : 'blocked'}.`);
      load();
    } catch (err: any) {
      setError(err?.message || 'Could not toggle block');
    }
  };

  const handleAddRoom = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await adminFetch('/rooms', { method: 'POST', body: JSON.stringify(roomForm) });
      setAddRoomOpen(false);
      setRoomForm({ room_number: '', floor: 1, room_type_id: data?.roomTypes?.[0]?.id || '', notes: '' });
      setFeedback('Physical room unit added.');
      load();
    } catch (err: any) {
      setError(err?.message || 'Failed to add room');
    }
  };

  const handleDeleteRoom = async (id: number) => {
    if (!window.confirm('Remove this room unit from inventory?')) return;
    try {
      await adminFetch(`/rooms/${id}`, { method: 'DELETE' });
      setFeedback('Room removed.');
      load();
    } catch (err: any) {
      setError(err?.message || 'Cannot delete room');
    }
  };

  const openTypeModal = (rt?: any) => {
    if (rt) {
      setEditType(rt);
      setTypeForm({
        id: rt.id,
        name: rt.name,
        category_label: rt.category_label,
        category: rt.category,
        base_price: rt.base_price,
        weekend_price: rt.weekend_price || Math.round(rt.base_price * 1.15),
        min_stay: rt.min_stay || 1,
        max_stay: rt.max_stay || 30,
        max_guests: rt.max_guests,
        beds: rt.beds,
        size_sqm: rt.size_sqm,
        view_type: rt.view_type,
        short_description: rt.short_description,
        full_description: rt.full_description,
        amenitiesText: (rt.amenities || []).join('\n'),
        highlightsText: (rt.highlights || []).join(', '),
        image: rt.image,
        featured: Boolean(rt.featured),
      });
    } else {
      setEditType(null);
      setTypeForm({
        id: '',
        name: '',
        category_label: 'Suite',
        category: 'Suite',
        base_price: 25000,
        weekend_price: 29000,
        min_stay: 1,
        max_stay: 30,
        max_guests: 2,
        beds: '1 King Bed',
        size_sqm: 48,
        view_type: 'Bouchaoui 3 Avenue',
        short_description: '',
        full_description: '',
        amenitiesText: 'Complimentary breakfast\nHigh-speed Wi-Fi\nPrivate covered garage',
        highlightsText: 'Wi-Fi, Breakfast, Balcony',
        image: '/assets/aistudio/35ca0da9_0324bff4.jpg',
        featured: false,
      });
    }
    setTypeModalOpen(true);
  };

  const handleUploadImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const uploaded = await adminFetch<{ url: string }>('/media/upload', {
        method: 'POST',
        body: JSON.stringify({ filename: file.name, dataUrl }),
      });
      setTypeForm((f) => ({ ...f, image: uploaded.url }));
      setFeedback('Room photo uploaded.');
    } catch (err: any) {
      setError(err?.message || 'Image upload failed');
    }
  };

  const handleSaveType = async (e: FormEvent) => {
    e.preventDefault();
    const payload = {
      ...typeForm,
      amenities: typeForm.amenitiesText.split('\n').map((s) => s.trim()).filter(Boolean),
      highlights: typeForm.highlightsText.split(',').map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (editType) {
        await adminFetch(`/room-types/${editType.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        setFeedback(`Updated ${typeForm.name}. Changes are now live on the public booking engine.`);
      } else {
        await adminFetch('/room-types', { method: 'POST', body: JSON.stringify(payload) });
        setFeedback(`Created residence type ${typeForm.name}.`);
      }
      setTypeModalOpen(false);
      load();
    } catch (err: any) {
      setError(err?.message || 'Could not save residence type');
    }
  };

  const handleSaveRule = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminFetch('/pricing-rules', {
        method: 'POST',
        body: JSON.stringify({
          ...ruleForm,
          room_type_id: ruleForm.room_type_id || null,
          price_override: ruleForm.price_override ? Number(ruleForm.price_override) : null,
          discount_percent: ruleForm.discount_percent ? Number(ruleForm.discount_percent) : null,
        }),
      });
      setRuleOpen(false);
      setFeedback('Pricing / availability rule saved and synced with public booking engine.');
      load();
    } catch (err: any) {
      setError(err?.message || 'Could not save rule');
    }
  };

  const filteredRooms = (data?.rooms || []).filter((r: any) => {
    if (floorFilter !== 'All' && String(r.floor) !== floorFilter) return false;
    if (statusFilter !== 'All' && r.status !== statusFilter) return false;
    return true;
  });

  const floors = Array.from(new Set((data?.rooms || []).map((r: any) => String(r.floor)))).sort();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Inventory & Revenue Control"
        title="Rooms, Pricing & Availability"
        subtitle="Real-time physical room overview, residence categories, seasonal/weekend rates, and date blocks."
        actions={
          <div className="flex flex-wrap gap-2">
            {canManageRooms && (
              <button type="button" onClick={() => setAddRoomOpen(true)} className={BTN_SECONDARY}>
                <Plus className="h-3.5 w-3.5" />
                <span>Add Room Unit</span>
              </button>
            )}
            {canManageRooms && (
              <button type="button" onClick={() => openTypeModal()} className={BTN_PRIMARY}>
                <Plus className="h-3.5 w-3.5" />
                <span>New Residence Type</span>
              </button>
            )}
          </div>
        }
      />

      {feedback && (
        <div className="px-4 py-3 rounded-[4px] bg-emerald-50 border border-emerald-300 text-sm text-emerald-800 flex justify-between">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback('')} className="text-xs underline">Dismiss</button>
        </div>
      )}
      {error && (
        <div className="px-4 py-3 rounded-[4px] bg-rose-50 border border-rose-300 text-sm text-rose-700">{error}</div>
      )}

      {/* Sub-navigation tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#0F1B1B]/15 pb-3">
        {[
          { key: 'inventory', label: `Visual Room Overview (${data?.rooms?.length || 0})` },
          { key: 'types', label: `Residence Types & Rates (${data?.roomTypes?.length || 0})` },
          { key: 'pricing', label: `Seasonal Rules & Blocks (${data?.pricingRules?.length || 0})` },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key as any)}
            className={`px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] rounded-[4px] transition-colors ${
              tab === t.key
                ? 'bg-[#0F1B1B] text-[#F7F3E9]'
                : 'bg-[#EFE9DA]/75 text-[#3C4B48] border border-[#0F1B1B]/15 hover:text-[#0F1B1B]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading || !data ? (
        <LoadingState />
      ) : tab === 'inventory' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={floorFilter}
              onChange={(e) => setFloorFilter(e.target.value)}
              className={`${INPUT_CLS} !w-auto`}
            >
              <option value="All">All Floors</option>
              {floors.map((fl) => (
                <option key={fl as string} value={fl as string}>
                  Floor {fl as string}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={`${INPUT_CLS} !w-auto`}
            >
              <option value="All">All Statuses</option>
              {ROOM_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredRooms.map((room: any) => (
              <Card
                key={room.id}
                className={`p-4 flex flex-col justify-between gap-3 ${
                  room.is_blocked ? 'border-rose-300' : ''
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <BedDouble className="h-4 w-4 text-[#8A6B38]" />
                        <h3 className="font-serif text-xl text-[#0F1B1B]">Room {room.room_number}</h3>
                      </div>
                      <p className="text-xs text-[#525E5B] mt-0.5">{room.room_type_name}</p>
                      <p className="text-[11px] text-[#525E5B]">Floor {room.floor} · {formatCurrency(room.base_price, currency)}/n</p>
                    </div>
                    <StatusBadge label={room.is_blocked ? 'Out of Service' : room.status} />
                  </div>

                  {room.current_guest && (
                    <div className="mt-3 p-2.5 rounded bg-[#D2B484]/10 border border-[#9A7640]/35 text-xs">
                      <p className="text-[#8A6B38] font-medium">In-House: {room.current_guest}</p>
                      <p className="text-[11px] text-[#525E5B] font-mono">{room.active_reservation_ref}</p>
                    </div>
                  )}

                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="text-[#525E5B]">Housekeeping:</span>
                    <StatusBadge label={room.housekeeping_status} />
                  </div>
                </div>

                {canManageRooms && (
                  <div className="pt-3 border-t border-[#0F1B1B]/12 space-y-2">
                    <select
                      value={room.status}
                      onChange={(e) => handleStatusUpdate(room.id, e.target.value)}
                      className={`${INPUT_CLS} !py-1.5 text-xs`}
                    >
                      {ROOM_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleBlock(room)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2 text-[11px] rounded bg-[#EFE9DA]/75 border border-[#0F1B1B]/15 text-[#243633] hover:border-[#0F1B1B]"
                      >
                        {room.is_blocked ? <Unlock className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                        <span>{room.is_blocked ? 'Unblock' : 'Block'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteRoom(room.id)}
                        className="p-1.5 rounded bg-[#EFE9DA]/75 border border-[#0F1B1B]/15 text-[#525E5B] hover:text-rose-700 hover:border-rose-400/40"
                        title="Delete room unit"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      ) : tab === 'types' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {(data.roomTypes || []).map((rt: any) => (
            <Card key={rt.id} className="overflow-hidden flex flex-col sm:flex-row">
              <div className="sm:w-44 h-44 sm:h-auto bg-[#EFE9DA]/75 shrink-0">
                <img src={rt.image} alt={rt.name} className="h-full w-full object-cover" />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.14em] text-[#8A6B38]">{rt.category_label}</p>
                      <h3 className="font-serif text-xl text-[#0F1B1B]">{rt.name}</h3>
                    </div>
                    <div className="text-end tabular-nums">
                      <p className="font-serif text-lg text-[#8A6B38]">{formatCurrency(rt.base_price, currency)}</p>
                      {rt.weekend_price && (
                        <p className="text-[11px] text-[#525E5B]">Wknd: {formatCurrency(rt.weekend_price, currency)}</p>
                      )}
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-[#525E5B] line-clamp-2">{rt.short_description}</p>
                  <p className="mt-2 text-xs text-[#525E5B]">
                    Up to {rt.max_guests} guests · {rt.beds} · {rt.size_sqm} m² · Stay {rt.min_stay}–{rt.max_stay}n
                  </p>
                </div>
                {(canManageRooms || canManagePricing) && (
                  <div className="flex justify-end">
                    <button type="button" onClick={() => openTypeModal(rt)} className={BTN_SECONDARY}>
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit Pricing &amp; Details</span>
                    </button>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm text-[#525E5B]">
              Configure seasonal pricing overrides, weekend plans, and room availability date blocks (synced directly with the public website).
            </p>
            {canManagePricing && (
              <button type="button" onClick={() => setRuleOpen(true)} className={BTN_PRIMARY}>
                <CalendarRange className="h-4 w-4" />
                <span>Add Rate Rule / Block</span>
              </button>
            )}
          </div>
          <Card className="overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-[#EFE9DA]/75 border-b border-[#0F1B1B]/15 text-[11px] uppercase tracking-[0.1em] text-[#525E5B]">
                <tr>
                  <th className="px-4 py-3 text-start">Rule Name</th>
                  <th className="px-4 py-3 text-start">Type</th>
                  <th className="px-4 py-3 text-start">Residence</th>
                  <th className="px-4 py-3 text-start">Period</th>
                  <th className="px-4 py-3 text-end">Adjustment</th>
                  <th className="px-4 py-3 text-end">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0F1B1B]/10">
                {(data.pricingRules || []).map((r: any) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3 font-medium text-[#0F1B1B]">{r.name}</td>
                    <td className="px-4 py-3"><StatusBadge label={r.rule_type === 'block' ? 'Out of Service' : 'Active'} /></td>
                    <td className="px-4 py-3 text-xs text-[#243633]">{r.room_type_name || 'All Residences'}</td>
                    <td dir="ltr" className="px-4 py-3 text-xs tabular-nums text-[#525E5B]">{r.start_date} → {r.end_date}</td>
                    <td dir="ltr" className="px-4 py-3 text-end text-xs text-[#8A6B38] tabular-nums">
                      {r.rule_type === 'block'
                        ? 'Blocked'
                        : r.price_override
                        ? formatCurrency(r.price_override, currency)
                        : r.discount_percent
                        ? `-${r.discount_percent}%`
                        : 'Plan'}
                    </td>
                    <td className="px-4 py-3 text-end">
                      {canManagePricing && (
                        <button
                          type="button"
                          onClick={async () => {
                            await adminFetch(`/pricing-rules/${r.id}`, { method: 'DELETE' });
                            load();
                          }}
                          className={BTN_DANGER}
                        >
                          Remove
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {(data.pricingRules || []).length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-xs text-[#525E5B]">
                      No seasonal rules or date blocks configured yet. Standard &amp; weekend room prices apply.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {/* Add Physical Room Modal */}
      <AdminModal open={addRoomOpen} title="Add Room Unit" onClose={() => setAddRoomOpen(false)} maxWidth="max-w-md">
        <form onSubmit={handleAddRoom} className="space-y-4">
          <div>
            <label className={LABEL_CLS}>Room Number *</label>
            <input
              required
              value={roomForm.room_number}
              onChange={(e) => setRoomForm({ ...roomForm, room_number: e.target.value })}
              placeholder="e.g. 502"
              className={INPUT_CLS}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLS}>Floor</label>
              <input
                type="number"
                min={0}
                max={30}
                value={roomForm.floor}
                onChange={(e) => setRoomForm({ ...roomForm, floor: Number(e.target.value) })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Residence Type *</label>
              <select
                value={roomForm.room_type_id}
                onChange={(e) => setRoomForm({ ...roomForm, room_type_id: e.target.value })}
                className={INPUT_CLS}
              >
                {(data?.roomTypes || []).map((rt: any) => (
                  <option key={rt.id} value={rt.id}>{rt.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className={LABEL_CLS}>Internal Notes</label>
            <input
              value={roomForm.notes}
              onChange={(e) => setRoomForm({ ...roomForm, notes: e.target.value })}
              placeholder="Corner balcony, adjoining door..."
              className={INPUT_CLS}
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[#0F1B1B]/15">
            <button type="button" onClick={() => setAddRoomOpen(false)} className={BTN_SECONDARY}>Cancel</button>
            <button type="submit" className={BTN_PRIMARY}>Add Unit</button>
          </div>
        </form>
      </AdminModal>

      {/* Edit / Create Residence Type Modal */}
      <AdminModal
        open={typeModalOpen}
        title={editType ? `Edit ${editType.name}` : 'Create Residence Type'}
        subtitle="Pricing, capacity, photos, and amenities sync immediately with the public booking website."
        onClose={() => setTypeModalOpen(false)}
      >
        <form onSubmit={handleSaveType} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLS}>Residence Name *</label>
              <input
                required
                value={typeForm.name}
                onChange={(e) => setTypeForm({ ...typeForm, name: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Category</label>
              <select
                value={typeForm.category}
                onChange={(e) => setTypeForm({ ...typeForm, category: e.target.value, category_label: e.target.value })}
                className={INPUT_CLS}
              >
                <option value="Deluxe">Deluxe</option>
                <option value="Suite">Suite</option>
                <option value="Villa">Villa / Presidential</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Standard Nightly Price ({currency}) *</label>
              <input
                type="number"
                required
                min={0}
                value={typeForm.base_price}
                onChange={(e) => setTypeForm({ ...typeForm, base_price: Number(e.target.value) })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Weekend Rate (Fri–Sat) ({currency})</label>
              <input
                type="number"
                min={0}
                value={typeForm.weekend_price}
                onChange={(e) => setTypeForm({ ...typeForm, weekend_price: Number(e.target.value) })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Max Guests</label>
              <input
                type="number"
                min={1}
                max={12}
                value={typeForm.max_guests}
                onChange={(e) => setTypeForm({ ...typeForm, max_guests: Number(e.target.value) })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Size (m²) &amp; Beds</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  value={typeForm.size_sqm}
                  onChange={(e) => setTypeForm({ ...typeForm, size_sqm: Number(e.target.value) })}
                  className={INPUT_CLS}
                />
                <input
                  value={typeForm.beds}
                  onChange={(e) => setTypeForm({ ...typeForm, beds: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
            </div>
            <div>
              <label className={LABEL_CLS}>Min Stay (Nights)</label>
              <input
                type="number"
                min={1}
                value={typeForm.min_stay}
                onChange={(e) => setTypeForm({ ...typeForm, min_stay: Number(e.target.value) })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Max Stay (Nights)</label>
              <input
                type="number"
                min={1}
                value={typeForm.max_stay}
                onChange={(e) => setTypeForm({ ...typeForm, max_stay: Number(e.target.value) })}
                className={INPUT_CLS}
              />
            </div>
          </div>

          <div>
            <label className={LABEL_CLS}>Room Photo URL or Upload</label>
            <div className="flex items-center gap-2">
              <input
                value={typeForm.image}
                onChange={(e) => setTypeForm({ ...typeForm, image: e.target.value })}
                className={INPUT_CLS}
              />
              <label className={`${BTN_SECONDARY} cursor-pointer shrink-0`}>
                <Upload className="h-3.5 w-3.5" />
                <span>Upload</span>
                <input type="file" accept="image/*" onChange={handleUploadImage} className="hidden" />
              </label>
            </div>
          </div>

          <div>
            <label className={LABEL_CLS}>Short Description</label>
            <textarea
              rows={2}
              value={typeForm.short_description}
              onChange={(e) => setTypeForm({ ...typeForm, short_description: e.target.value })}
              className={INPUT_CLS}
            />
          </div>

          <div>
            <label className={LABEL_CLS}>Amenities (one per line)</label>
            <textarea
              rows={3}
              value={typeForm.amenitiesText}
              onChange={(e) => setTypeForm({ ...typeForm, amenitiesText: e.target.value })}
              className={INPUT_CLS}
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-[#243633]">
            <input
              type="checkbox"
              checked={typeForm.featured}
              onChange={(e) => setTypeForm({ ...typeForm, featured: e.target.checked })}
              className="accent-[#D2B484]"
            />
            <span>Feature on public website homepage</span>
          </label>

          <div className="flex justify-end gap-2 pt-4 border-t border-[#0F1B1B]/15">
            <button type="button" onClick={() => setTypeModalOpen(false)} className={BTN_SECONDARY}>Cancel</button>
            <button type="submit" className={BTN_PRIMARY}>Save Residence Type</button>
          </div>
        </form>
      </AdminModal>

      {/* Pricing Rule / Date Block Modal */}
      <AdminModal open={ruleOpen} title="Add Seasonal Rate or Date Block" onClose={() => setRuleOpen(false)}>
        <form onSubmit={handleSaveRule} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className={LABEL_CLS}>Rule Name *</label>
              <input
                required
                value={ruleForm.name}
                onChange={(e) => setRuleForm({ ...ruleForm, name: e.target.value })}
                placeholder="e.g., Summer High Season or Floor Renovation Block"
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Rule Type</label>
              <select
                value={ruleForm.rule_type}
                onChange={(e) => setRuleForm({ ...ruleForm, rule_type: e.target.value })}
                className={INPUT_CLS}
              >
                <option value="seasonal">Seasonal Rate Override</option>
                <option value="plan">Special Pricing Plan</option>
                <option value="block">Block Availability</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Apply To Residence</label>
              <select
                value={ruleForm.room_type_id}
                onChange={(e) => setRuleForm({ ...ruleForm, room_type_id: e.target.value })}
                className={INPUT_CLS}
              >
                <option value="">All Residence Types</option>
                {(data?.roomTypes || []).map((rt: any) => (
                  <option key={rt.id} value={rt.id}>{rt.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Start Date *</label>
              <input
                type="date"
                required
                value={ruleForm.start_date}
                onChange={(e) => setRuleForm({ ...ruleForm, start_date: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>End Date *</label>
              <input
                type="date"
                required
                min={ruleForm.start_date}
                value={ruleForm.end_date}
                onChange={(e) => setRuleForm({ ...ruleForm, end_date: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
            {ruleForm.rule_type !== 'block' && (
              <>
                <div>
                  <label className={LABEL_CLS}>Fixed Nightly Price Override ({currency})</label>
                  <input
                    type="number"
                    min={0}
                    value={ruleForm.price_override}
                    onChange={(e) => setRuleForm({ ...ruleForm, price_override: e.target.value })}
                    placeholder="Leave blank to use discount %"
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Or Discount (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={90}
                    value={ruleForm.discount_percent}
                    onChange={(e) => setRuleForm({ ...ruleForm, discount_percent: e.target.value })}
                    placeholder="e.g., 15"
                    className={INPUT_CLS}
                  />
                </div>
              </>
            )}
          </div>
          <div className="flex justify-end gap-2 pt-4 border-t border-[#0F1B1B]/15">
            <button type="button" onClick={() => setRuleOpen(false)} className={BTN_SECONDARY}>Cancel</button>
            <button type="submit" className={BTN_PRIMARY}>Save Rule</button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
