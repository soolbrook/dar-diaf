import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Plus, Power, Edit3, ConciergeBell } from 'lucide-react';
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

export function ServicesModule({
  currency,
  canManage,
  onServicesChanged,
}: {
  currency: string;
  canManage: boolean;
  onServicesChanged?: () => void;
}) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showOptional, setShowOptional] = useState(false);
  const [reqOpen, setReqOpen] = useState(false);
  const [editSvc, setEditSvc] = useState<any>(null);
  const [feedback, setFeedback] = useState('');

  const [reqForm, setReqForm] = useState({
    service_id: '',
    guest_name: '',
    details: '',
    amount: '',
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch('/services');
      setData(res);
      const active = (res.services || []).filter((s: any) => s.is_offered && s.is_enabled);
      setReqForm((f) => ({ ...f, service_id: f.service_id || String(active[0]?.id || '') }));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleService = async (svc: any) => {
    const nextOffered = svc.is_offered ? 0 : 1;
    await adminFetch(`/services/${svc.id}`, {
      method: 'PUT',
      body: JSON.stringify({ is_offered: nextOffered, is_enabled: nextOffered }),
    });
    setFeedback(`${svc.name} ${nextOffered ? 'enabled' : 'disabled'} for Hotel Dar Diaf.`);
    load();
    onServicesChanged?.();
  };

  const handleSaveSvc = async (e: FormEvent) => {
    e.preventDefault();
    if (!editSvc) return;
    await adminFetch(`/services/${editSvc.id}`, {
      method: 'PUT',
      body: JSON.stringify(editSvc),
    });
    setEditSvc(null);
    setFeedback('Service details updated.');
    load();
    onServicesChanged?.();
  };

  const handleCreateRequest = async (e: FormEvent) => {
    e.preventDefault();
    await adminFetch('/service-requests', {
      method: 'POST',
      body: JSON.stringify({
        ...reqForm,
        service_id: Number(reqForm.service_id),
        amount: reqForm.amount ? Number(reqForm.amount) : 0,
      }),
    });
    setReqOpen(false);
    setReqForm((f) => ({ ...f, guest_name: '', details: '', amount: '' }));
    setFeedback('Guest service request logged.');
    load();
  };

  const updateRequestStatus = async (id: number, status: string) => {
    await adminFetch(`/service-requests/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    load();
  };

  const offered = (data?.services || []).filter((s: any) => s.is_offered);
  const optional = (data?.services || []).filter((s: any) => !s.is_offered);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Guest Services & Facilities"
        title="Hotel Services"
        subtitle="Manage the active services offered by Hotel Dar Diaf Bouchaoui 3 and track guest service orders."
        actions={
          <div className="flex flex-wrap gap-2">
            {canManage && (
              <button
                type="button"
                onClick={() => setShowOptional((v) => !v)}
                className={BTN_SECONDARY}
              >
                <span>{showOptional ? 'Hide Unoffered Facilities' : `Configure Optional Modules (${optional.length})`}</span>
              </button>
            )}
            {canManage && (
              <button type="button" onClick={() => setReqOpen(true)} className={BTN_PRIMARY}>
                <Plus className="h-4 w-4" />
                <span>New Service Request</span>
              </button>
            )}
          </div>
        }
      />

      {feedback && (
        <div className="px-4 py-3 rounded-[4px] bg-emerald-50 border border-emerald-300 text-sm text-emerald-800">
          {feedback}
        </div>
      )}

      {loading || !data ? (
        <LoadingState />
      ) : (
        <>
          {/* Offered Services Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {offered.map((s: any) => (
              <Card key={s.id} className="p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.14em] text-[#8A6B38]">{s.category}</p>
                      <h3 className="font-serif text-xl text-[#0F1B1B] mt-0.5">{s.name}</h3>
                    </div>
                    <StatusBadge label={s.is_enabled ? 'Active' : 'Inactive'} />
                  </div>
                  <p className="mt-2 text-xs text-[#525E5B] leading-relaxed">{s.description}</p>
                  <div className="mt-3 flex items-center justify-between text-xs pt-3 border-t border-[#0F1B1B]/12">
                    <span className="text-[#525E5B]">{s.schedule}</span>
                    <span dir="ltr" className="font-semibold text-[#8A6B38] tabular-nums">
                      {s.price > 0 ? formatCurrency(s.price, currency) : 'Complimentary / Menu'}
                    </span>
                  </div>
                </div>
                {canManage && (
                  <div className="flex items-center justify-end gap-2">
                    <button type="button" onClick={() => setEditSvc({ ...s })} className={BTN_SECONDARY}>
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleService(s)}
                      className="px-3 py-2 rounded-[4px] text-xs border border-[#0F1B1B]/15 text-[#525E5B] hover:text-rose-700 hover:border-rose-400/40"
                      title="Disable service module"
                    >
                      <Power className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </Card>
            ))}
          </div>

          {/* Optional Modules Panel (Hidden unless admin configures facilities) */}
          {showOptional && optional.length > 0 && (
            <Card className="p-5 border-dashed border-[#0F1B1B]/15 space-y-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8A6B38]">
                  Optional Property Facilities (Currently Not Offered)
                </p>
                <p className="text-xs text-[#525E5B] mt-0.5">
                  Enable a module below only if Hotel Dar Diaf adds this facility. Disabled facilities stay hidden from staff operations.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {optional.map((s: any) => (
                  <div key={s.id} className="p-3.5 rounded bg-[#EFE9DA]/75 border border-[#0F1B1B]/15 flex flex-col justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-[#243633]">{s.name}</p>
                      <p className="text-[11px] text-[#525E5B] mt-0.5">{s.description}</p>
                    </div>
                    <button type="button" onClick={() => toggleService(s)} className={`${BTN_SECONDARY} w-full`}>
                      Enable Facility
                    </button>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Guest Service Requests */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-2">
              <ConciergeBell className="h-4 w-4 text-[#8A6B38]" />
              <h2 className="font-serif text-xl text-[#0F1B1B]">Guest Service Requests</h2>
            </div>
            {(data.requests || []).length === 0 ? (
              <EmptyState title="No service requests logged" description="Airport transfers, laundry pickups, and celebration room setups will be tracked here." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-[#EFE9DA]/75 border-b border-[#0F1B1B]/15 text-[11px] uppercase tracking-[0.1em] text-[#525E5B]">
                    <tr>
                      <th className="px-4 py-3 text-start">Service</th>
                      <th className="px-4 py-3 text-start">Guest</th>
                      <th className="px-4 py-3 text-start">Details</th>
                      <th className="px-4 py-3 text-end">Charge</th>
                      <th className="px-4 py-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0F1B1B]/10">
                    {data.requests.map((req: any) => (
                      <tr key={req.id}>
                        <td className="px-4 py-3 font-medium text-[#0F1B1B]">{req.service_name}</td>
                        <td className="px-4 py-3 text-xs text-[#243633]">
                          {req.guest_name}
                          {req.room_number && <span className="text-[#8A6B38]"> · Room {req.room_number}</span>}
                        </td>
                        <td className="px-4 py-3 text-xs text-[#525E5B]">{req.details || '—'}</td>
                        <td dir="ltr" className="px-4 py-3 text-end text-xs text-[#8A6B38] tabular-nums">
                          {formatCurrency(req.amount, currency)}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {canManage ? (
                            <select
                              value={req.status}
                              onChange={(e) => updateRequestStatus(req.id, e.target.value)}
                              className={`${INPUT_CLS} !py-1 !w-auto text-xs`}
                            >
                              <option value="Requested">Requested</option>
                              <option value="In Progress">In Progress</option>
                              <option value="Completed">Completed</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          ) : (
                            <StatusBadge label={req.status} />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}

      {/* Edit Service Modal */}
      <AdminModal open={Boolean(editSvc)} title={`Edit ${editSvc?.name || ''}`} onClose={() => setEditSvc(null)} maxWidth="max-w-lg">
        {editSvc && (
          <form onSubmit={handleSaveSvc} className="space-y-4">
            <div>
              <label className={LABEL_CLS}>Service Name</label>
              <input value={editSvc.name} onChange={(e) => setEditSvc({ ...editSvc, name: e.target.value })} className={INPUT_CLS} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={LABEL_CLS}>Price ({currency})</label>
                <input type="number" min={0} value={editSvc.price} onChange={(e) => setEditSvc({ ...editSvc, price: Number(e.target.value) })} className={INPUT_CLS} />
              </div>
              <div>
                <label className={LABEL_CLS}>Schedule</label>
                <input value={editSvc.schedule} onChange={(e) => setEditSvc({ ...editSvc, schedule: e.target.value })} className={INPUT_CLS} />
              </div>
            </div>
            <div>
              <label className={LABEL_CLS}>Description</label>
              <textarea rows={3} value={editSvc.description} onChange={(e) => setEditSvc({ ...editSvc, description: e.target.value })} className={INPUT_CLS} />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-[#0F1B1B]/15">
              <button type="button" onClick={() => setEditSvc(null)} className={BTN_SECONDARY}>Cancel</button>
              <button type="submit" className={BTN_PRIMARY}>Save Service</button>
            </div>
          </form>
        )}
      </AdminModal>

      {/* New Request Modal */}
      <AdminModal open={reqOpen} title="Log Guest Service Request" onClose={() => setReqOpen(false)} maxWidth="max-w-lg">
        <form onSubmit={handleCreateRequest} className="space-y-4">
          <div>
            <label className={LABEL_CLS}>Service *</label>
            <select value={reqForm.service_id} onChange={(e) => setReqForm({ ...reqForm, service_id: e.target.value })} className={INPUT_CLS}>
              {offered.map((s: any) => (
                <option key={s.id} value={s.id}>{s.name} ({formatCurrency(s.price, currency)})</option>
              ))}
            </select>
          </div>
          <div>
            <label className={LABEL_CLS}>Guest Name *</label>
            <input required value={reqForm.guest_name} onChange={(e) => setReqForm({ ...reqForm, guest_name: e.target.value })} className={INPUT_CLS} />
          </div>
          <div>
            <label className={LABEL_CLS}>Details / Time / Flight Number</label>
            <textarea rows={2} value={reqForm.details} onChange={(e) => setReqForm({ ...reqForm, details: e.target.value })} className={INPUT_CLS} />
          </div>
          <div>
            <label className={LABEL_CLS}>Amount Override ({currency})</label>
            <input type="number" min={0} value={reqForm.amount} onChange={(e) => setReqForm({ ...reqForm, amount: e.target.value })} placeholder="Leave blank for standard rate" className={INPUT_CLS} />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[#0F1B1B]/15">
            <button type="button" onClick={() => setReqOpen(false)} className={BTN_SECONDARY}>Cancel</button>
            <button type="submit" className={BTN_PRIMARY}>Create Request</button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
