import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Plus, Sparkles, Wrench, CheckCircle2, Play } from 'lucide-react';
import { adminFetch } from '../api';
import {
  AdminModal,
  BTN_PRIMARY,
  BTN_SECONDARY,
  Card,
  INPUT_CLS,
  LABEL_CLS,
  LoadingState,
  PageHeader,
  StatusBadge,
} from '../components/AdminUI';

export function HousekeepingModule({ canManage }: { canManage: boolean }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [form, setForm] = useState({
    room_id: '',
    task_type: 'Cleaning',
    priority: 'Normal',
    assigned_to: '',
    notes: '',
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch('/housekeeping');
      setData(res);
      setForm((f) => ({ ...f, room_id: f.room_id || String(res.rooms?.[0]?.id || '') }));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreateTask = async (e: FormEvent) => {
    e.preventDefault();
    await adminFetch('/housekeeping/tasks', {
      method: 'POST',
      body: JSON.stringify({
        ...form,
        room_id: Number(form.room_id),
        assigned_to: form.assigned_to ? Number(form.assigned_to) : null,
      }),
    });
    setModalOpen(false);
    setForm((f) => ({ ...f, notes: '' }));
    setFeedback('Housekeeping task created and room status updated.');
    load();
  };

  const updateTask = async (id: number, patch: Record<string, any>) => {
    await adminFetch(`/housekeeping/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    setFeedback('Task status synced with room inventory.');
    load();
  };

  const rooms = data?.rooms || [];
  const tasks = data?.tasks || [];

  const cols = [
    {
      title: 'Needs Cleaning',
      badge: 'Dirty',
      items: rooms.filter((r: any) => r.housekeeping_status === 'Dirty' || r.status === 'Cleaning'),
    },
    {
      title: 'In Progress',
      badge: 'In Progress',
      items: rooms.filter((r: any) => r.housekeeping_status === 'In Progress'),
    },
    {
      title: 'Clean & Ready',
      badge: 'Clean',
      items: rooms.filter(
        (r: any) =>
          (r.housekeeping_status === 'Clean' || r.housekeeping_status === 'Inspected') &&
          r.status !== 'Maintenance' &&
          r.status !== 'Cleaning'
      ),
    },
    {
      title: 'Maintenance',
      badge: 'Maintenance',
      items: rooms.filter((r: any) => r.status === 'Maintenance' || r.status === 'Out of Service'),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Housekeeping & Engineering"
        title="Housekeeping Board"
        subtitle="Visual room readiness board, cleaning task assignments, priorities, and maintenance tracking."
        actions={
          canManage && (
            <button type="button" onClick={() => setModalOpen(true)} className={BTN_PRIMARY}>
              <Plus className="h-4 w-4" />
              <span>Assign Cleaning / Maintenance</span>
            </button>
          )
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
          {/* Visual 4-Column Housekeeping Room Board */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {cols.map((col) => (
              <Card key={col.title} className="p-4 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#0F1B1B]/15">
                  <h2 className="font-serif text-lg text-[#0F1B1B]">{col.title}</h2>
                  <span className="text-xs font-mono text-[#8A6B38]">{col.items.length}</span>
                </div>
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {col.items.map((r: any) => (
                    <div
                      key={r.id}
                      className="p-3 rounded bg-[#EFE9DA]/75 border border-[#0F1B1B]/12 flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#0F1B1B]">Room {r.room_number}</p>
                        <p className="text-[#525E5B] text-[11px]">{r.room_type_name}</p>
                      </div>
                      <StatusBadge label={r.status} />
                    </div>
                  ))}
                  {col.items.length === 0 && (
                    <p className="text-xs text-[#525E5B] py-6 text-center">No rooms in this column</p>
                  )}
                </div>
              </Card>
            ))}
          </div>

          {/* Active Housekeeping & Maintenance Tasks Table */}
          <Card className="p-6 space-y-4">
            <h2 className="font-serif text-xl text-[#0F1B1B]">Assigned Tasks Queue</h2>
            {tasks.length === 0 ? (
              <p className="text-sm text-[#525E5B] py-6 text-center">
                No housekeeping or maintenance tasks currently queued. Tasks are auto-created on guest check-out or added above.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-[#EFE9DA]/75 border-b border-[#0F1B1B]/15 text-[11px] uppercase tracking-[0.1em] text-[#525E5B]">
                    <tr>
                      <th className="px-4 py-3 text-start">Room</th>
                      <th className="px-4 py-3 text-start">Task</th>
                      <th className="px-4 py-3 text-center">Priority</th>
                      <th className="px-4 py-3 text-start">Assigned Staff</th>
                      <th className="px-4 py-3 text-center">Status</th>
                      <th className="px-4 py-3 text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0F1B1B]/10">
                    {tasks.map((t: any) => (
                      <tr key={t.id}>
                        <td className="px-4 py-3 font-medium text-[#0F1B1B]">
                          Room {t.room_number}
                          <p className="text-xs text-[#525E5B]">{t.room_type_name}</p>
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <span className="inline-flex items-center gap-1.5 text-[#243633] font-medium">
                            {t.task_type === 'Maintenance' ? (
                              <Wrench className="h-3.5 w-3.5 text-orange-400" />
                            ) : (
                              <Sparkles className="h-3.5 w-3.5 text-[#8A6B38]" />
                            )}
                            {t.task_type}
                          </span>
                          {t.notes && <p className="text-[#525E5B] mt-0.5">{t.notes}</p>}
                        </td>
                        <td className="px-4 py-3 text-center"><StatusBadge label={t.priority} /></td>
                        <td className="px-4 py-3 text-xs">
                          {canManage ? (
                            <select
                              value={t.assigned_to || ''}
                              onChange={(e) => updateTask(t.id, { assigned_to: e.target.value ? Number(e.target.value) : null })}
                              className={`${INPUT_CLS} !py-1.5 text-xs max-w-[180px]`}
                            >
                              <option value="">Unassigned</option>
                              {(data.staff || []).map((s: any) => (
                                <option key={s.id} value={s.id}>{s.full_name}</option>
                              ))}
                            </select>
                          ) : (
                            t.assigned_name || 'Unassigned'
                          )}
                        </td>
                        <td className="px-4 py-3 text-center"><StatusBadge label={t.status} /></td>
                        <td className="px-4 py-3 text-end">
                          {canManage && (
                            <div className="inline-flex items-center gap-1.5">
                              {t.status === 'Pending' && (
                                <button
                                  type="button"
                                  onClick={() => updateTask(t.id, { status: 'In Progress' })}
                                  className={BTN_SECONDARY}
                                >
                                  <Play className="h-3.5 w-3.5" />
                                  <span>Start</span>
                                </button>
                              )}
                              {(t.status === 'Pending' || t.status === 'In Progress') && (
                                <button
                                  type="button"
                                  onClick={() => updateTask(t.id, { status: 'Completed' })}
                                  className={BTN_PRIMARY}
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  <span>Mark Ready</span>
                                </button>
                              )}
                            </div>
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

      <AdminModal open={modalOpen} title="Create Housekeeping or Maintenance Task" onClose={() => setModalOpen(false)} maxWidth="max-w-lg">
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLS}>Room *</label>
              <select value={form.room_id} onChange={(e) => setForm({ ...form, room_id: e.target.value })} className={INPUT_CLS}>
                {rooms.map((r: any) => (
                  <option key={r.id} value={r.id}>Room {r.room_number} ({r.room_type_name})</option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Task Type</label>
              <select value={form.task_type} onChange={(e) => setForm({ ...form, task_type: e.target.value })} className={INPUT_CLS}>
                <option value="Cleaning">Standard Cleaning</option>
                <option value="Deep Clean">Deep Clean</option>
                <option value="Turndown">Evening Turndown</option>
                <option value="Maintenance">Maintenance Request</option>
                <option value="Inspection">Supervisor Inspection</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Priority</label>
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className={INPUT_CLS}>
                <option value="Low">Low</option>
                <option value="Normal">Normal</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Assign Employee</label>
              <select value={form.assigned_to} onChange={(e) => setForm({ ...form, assigned_to: e.target.value })} className={INPUT_CLS}>
                <option value="">Unassigned</option>
                {(data?.staff || []).map((s: any) => (
                  <option key={s.id} value={s.id}>{s.full_name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className={LABEL_CLS}>Housekeeping / Maintenance Notes</label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Specify linen refresh, AC check, romantic rose setup..."
              className={INPUT_CLS}
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[#0F1B1B]/15">
            <button type="button" onClick={() => setModalOpen(false)} className={BTN_SECONDARY}>Cancel</button>
            <button type="submit" className={BTN_PRIMARY}>Create Task</button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
