import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from 'react';
import { Plus, Tag, Trash2, Upload } from 'lucide-react';
import { adminFetch, formatCurrency, readFileAsDataUrl } from '../api';
import {
  AdminModal,
  BTN_DANGER,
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

export function PromotionsModule({
  currency,
  canManage,
}: {
  currency: string;
  canManage: boolean;
}) {
  const [promotions, setPromotions] = useState<any[]>([]);
  const [roomTypes, setRoomTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    code: '',
    description: '',
    image: '/assets/aistudio/w2048h1146x0y6-01613483_91569a5c.jpg',
    discount_type: 'percentage',
    discount_value: 15,
    start_date: new Date().toISOString().slice(0, 10),
    end_date: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    applicable_room_types: [] as string[],
    is_active: true,
    show_on_website: true,
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [pData, rData] = await Promise.all([
        adminFetch('/promotions'),
        adminFetch('/rooms/overview').catch(() => ({ roomTypes: [] })),
      ]);
      setPromotions(pData.promotions || []);
      setRoomTypes(rData.roomTypes || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    const res = await adminFetch<{ url: string }>('/media/upload', {
      method: 'POST',
      body: JSON.stringify({ filename: file.name, dataUrl }),
    });
    setForm((f) => ({ ...f, image: res.url }));
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await adminFetch('/promotions', { method: 'POST', body: JSON.stringify(form) });
      setModalOpen(false);
      setForm((f) => ({ ...f, title: '', code: '', description: '', applicable_room_types: [] }));
      setFeedback('Promotion created and synced with the public booking engine.');
      load();
    } catch (err: any) {
      setError(err?.message || 'Could not create promotion');
    }
  };

  const toggleActive = async (p: any) => {
    await adminFetch(`/promotions/${p.id}`, {
      method: 'PUT',
      body: JSON.stringify({ is_active: !p.is_active }),
    });
    load();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Revenue & Marketing"
        title="Offers & Promotions"
        subtitle="Create promotional discount codes, seasonal packages, and website booking offers."
        actions={
          canManage && (
            <button type="button" onClick={() => setModalOpen(true)} className={BTN_PRIMARY}>
              <Plus className="h-4 w-4" />
              <span>Create Promotion</span>
            </button>
          )
        }
      />

      {feedback && (
        <div className="px-4 py-3 rounded-[4px] bg-emerald-50 border border-emerald-300 text-sm text-emerald-800">{feedback}</div>
      )}
      {error && (
        <div className="px-4 py-3 rounded-[4px] bg-rose-50 border border-rose-300 text-sm text-rose-700">{error}</div>
      )}

      {loading ? (
        <LoadingState />
      ) : promotions.length === 0 ? (
        <EmptyState
          title="No promotions active"
          description="Create an offer with a promo code (e.g. WINTER15) and it will automatically validate in the public website booking engine."
          action={
            canManage && (
              <button type="button" onClick={() => setModalOpen(true)} className={BTN_PRIMARY}>
                <Tag className="h-4 w-4" />
                <span>Create First Offer</span>
              </button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {promotions.map((p) => (
            <Card key={p.id} className="overflow-hidden flex flex-col sm:flex-row">
              {p.image && (
                <div className="sm:w-40 h-40 sm:h-auto bg-[#EFE9DA]/75 shrink-0">
                  <img src={p.image} alt={p.title} className="h-full w-full object-cover" />
                </div>
              )}
              <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#0F1B1B]/10 text-[#0F1B1B] border border-[#9A7640]/40">
                        {p.code}
                      </span>
                      <h3 className="font-serif text-xl text-[#0F1B1B] mt-1.5">{p.title}</h3>
                    </div>
                    <StatusBadge label={p.is_active ? 'Active' : 'Inactive'} />
                  </div>
                  <p className="text-xs text-[#525E5B] mt-1.5">{p.description}</p>
                  <p dir="ltr" className="text-xs text-[#8A6B38] mt-2 font-semibold">
                    {p.discount_type === 'percentage'
                      ? `${p.discount_value}% Off`
                      : `${formatCurrency(p.discount_value, currency)} Off`}{' '}
                    · {p.start_date} → {p.end_date}
                  </p>
                  <p className="text-[11px] text-[#525E5B] mt-1">
                    {p.show_on_website ? 'Visible on public booking widget' : 'Internal / private code only'}
                  </p>
                </div>

                {canManage && (
                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#0F1B1B]/12">
                    <button type="button" onClick={() => toggleActive(p)} className={BTN_SECONDARY}>
                      {p.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminFetch(`/promotions/${p.id}`, { method: 'DELETE' });
                        load();
                      }}
                      className={BTN_DANGER}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <AdminModal open={modalOpen} title="Create Offer / Promotion" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLS}>Offer Title *</label>
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Weekend Escape in Bouchaoui 3" className={INPUT_CLS} />
            </div>
            <div>
              <label className={LABEL_CLS}>Promo Code *</label>
              <input required dir="ltr" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="DARDIAF15" className={INPUT_CLS} />
            </div>
            <div>
              <label className={LABEL_CLS}>Discount Type</label>
              <select value={form.discount_type} onChange={(e) => setForm({ ...form, discount_type: e.target.value })} className={INPUT_CLS}>
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount ({currency})</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Discount Value *</label>
              <input type="number" required min={1} value={form.discount_value} onChange={(e) => setForm({ ...form, discount_value: Number(e.target.value) })} className={INPUT_CLS} />
            </div>
            <div>
              <label className={LABEL_CLS}>Start Date *</label>
              <input type="date" required value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} className={INPUT_CLS} />
            </div>
            <div>
              <label className={LABEL_CLS}>Expiration Date *</label>
              <input type="date" required min={form.start_date} value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} className={INPUT_CLS} />
            </div>
          </div>

          <div>
            <label className={LABEL_CLS}>Description</label>
            <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={INPUT_CLS} />
          </div>

          <div>
            <label className={LABEL_CLS}>Promotional Image</label>
            <div className="flex gap-2">
              <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className={INPUT_CLS} />
              <label className={`${BTN_SECONDARY} cursor-pointer shrink-0`}>
                <Upload className="h-3.5 w-3.5" />
                <span>Upload</span>
                <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
              </label>
            </div>
          </div>

          <div>
            <label className={LABEL_CLS}>Applicable Residences (leave empty for all)</label>
            <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto p-3 rounded bg-[#EFE9DA]/75 border border-[#0F1B1B]/15">
              {roomTypes.map((rt) => {
                const checked = form.applicable_room_types.includes(rt.id);
                return (
                  <label key={rt.id} className="flex items-center gap-2 text-xs text-[#243633]">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setForm((f) => ({
                          ...f,
                          applicable_room_types: checked
                            ? f.applicable_room_types.filter((id) => id !== rt.id)
                            : [...f.applicable_room_types, rt.id],
                        }))
                      }
                      className="accent-[#D2B484]"
                    />
                    <span className="truncate">{rt.name}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-[#243633]">
            <input type="checkbox" checked={form.show_on_website} onChange={(e) => setForm({ ...form, show_on_website: e.target.checked })} className="accent-[#D2B484]" />
            <span>Display offer on the public website booking engine</span>
          </label>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#0F1B1B]/15">
            <button type="button" onClick={() => setModalOpen(false)} className={BTN_SECONDARY}>Cancel</button>
            <button type="submit" className={BTN_PRIMARY}>Save Promotion</button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
