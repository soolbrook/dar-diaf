import { FormEvent, useCallback, useEffect, useState } from 'react';
import { LogIn, LogOut, KeyRound, Printer, RefreshCw } from 'lucide-react';
import { adminFetch, formatCurrency, printHtmlDocument } from '../api';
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

export function FrontDeskModule({
  currency,
  canManage,
}: {
  currency: string;
  canManage: boolean;
}) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  // Check-in modal
  const [checkInTarget, setCheckInTarget] = useState<any>(null);
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [arrivalNotes, setArrivalNotes] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  // Check-out modal
  const [checkOutTarget, setCheckOutTarget] = useState<any>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('Cash');
  const [checkoutNotes, setCheckoutNotes] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch('/frontdesk/overview');
      setData(res);
    } catch (err: any) {
      setError(err?.message || 'Failed to load front desk');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCheckIn = (res: any) => {
    setCheckInTarget(res);
    setSelectedRoomId(res.room_id ? String(res.room_id) : '');
    setArrivalNotes(res.arrival_notes || '');
    setSpecialRequests(res.special_requests || '');
    setError('');
  };

  const confirmCheckIn = async (e: FormEvent) => {
    e.preventDefault();
    if (!checkInTarget) return;
    try {
      const result = await adminFetch(`/frontdesk/checkin/${checkInTarget.id}`, {
        method: 'POST',
        body: JSON.stringify({
          roomId: selectedRoomId ? Number(selectedRoomId) : undefined,
          arrivalNotes,
          specialRequests,
        }),
      });
      setCheckInTarget(null);
      setFeedback(`Checked in ${checkInTarget.guest_name} to Room ${result.roomNumber}.`);
      load();
    } catch (err: any) {
      setError(err?.message || 'Check-in failed');
    }
  };

  const openCheckOut = (res: any) => {
    setCheckOutTarget(res);
    const due = Math.max(0, Number(res.total_amount) - Number(res.paid_amount));
    setPayAmount(due > 0 ? String(due) : '0');
    setCheckoutNotes('');
    setError('');
  };

  const confirmCheckOut = async (e: FormEvent) => {
    e.preventDefault();
    if (!checkOutTarget) return;
    try {
      await adminFetch(`/frontdesk/checkout/${checkOutTarget.id}`, {
        method: 'POST',
        body: JSON.stringify({
          paymentAmount: Number(payAmount || 0),
          paymentMethod: payMethod,
          notes: checkoutNotes,
        }),
      });
      setCheckOutTarget(null);
      setFeedback(
        `Check-out completed for ${checkOutTarget.guest_name}. Room ${checkOutTarget.room_number || ''} moved to Cleaning queue automatically.`
      );
      load();
    } catch (err: any) {
      setError(err?.message || 'Check-out failed');
    }
  };

  const printFinalInvoice = (r: any) => {
    const due = Math.max(0, Number(r.total_amount) - Number(r.paid_amount));
    printHtmlDocument(
      `Final Invoice · ${r.reference}`,
      `
      <div class="header">
        <div><h1 class="brand">Hotel Dar Diaf</h1><div class="sub">Final Departure Statement</div></div>
        <div class="meta"><strong>${r.reference}</strong><br/>Room ${r.room_number || '—'} · ${r.room_type_name}</div>
      </div>
      <div class="grid">
        <div class="box"><div class="label">Guest</div><strong>${r.guest_name}</strong><br/>${r.guest_phone || ''}</div>
        <div class="box"><div class="label">Stay</div>${r.check_in} → ${r.check_out} (${r.nights} nights)</div>
      </div>
      <table>
        <tbody>
          <tr><td>Total Stay &amp; Extras</td><td style="text-align:right">${formatCurrency(r.total_amount, currency)}</td></tr>
          <tr><td>Payments Recorded</td><td style="text-align:right">${formatCurrency(r.paid_amount, currency)}</td></tr>
          <tr class="total-row"><td>Outstanding Balance</td><td style="text-align:right">${formatCurrency(due, currency)}</td></tr>
        </tbody>
      </table>
      `
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Reception Desk"
        title="Check-In & Check-Out"
        subtitle="Fast reception desk workflows for arrivals, room assignment, in-house stays, and automated checkout housekeeping."
        actions={
          <button type="button" onClick={load} className={BTN_SECONDARY}>
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh Desk</span>
          </button>
        }
      />

      {feedback && (
        <div className="px-4 py-3 rounded-[4px] bg-emerald-50 border border-emerald-300 text-sm text-emerald-800">
          {feedback}
        </div>
      )}
      {error && (
        <div className="px-4 py-3 rounded-[4px] bg-rose-50 border border-rose-300 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading || !data ? (
        <LoadingState />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Expected Arrivals */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#0F1B1B]/15 pb-3">
              <div className="flex items-center gap-2">
                <LogIn className="h-4 w-4 text-[#8A6B38]" />
                <h2 className="font-serif text-xl text-[#0F1B1B]">
                  Expected Arrivals ({data.arrivals?.length || 0})
                </h2>
              </div>
              <span className="text-xs text-[#525E5B]">Today: {data.today}</span>
            </div>

            {(data.arrivals || []).length === 0 ? (
              <EmptyState title="No pending arrivals" description="Confirmed arrivals due today or tomorrow will appear here." />
            ) : (
              <div className="space-y-3">
                {data.arrivals.map((r: any) => (
                  <div
                    key={r.id}
                    className="p-4 rounded-md bg-[#EFE9DA]/75 border border-[#0F1B1B]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-[#0F1B1B]">{r.guest_name}</span>
                        <StatusBadge label={r.status} />
                      </div>
                      <p className="text-xs text-[#525E5B] mt-1">
                        <span className="font-mono text-[#8A6B38] me-2">{r.reference}</span>
                        {r.room_type_name} {r.room_number ? `· Room ${r.room_number}` : '· Room TBD'}
                      </p>
                      <p dir="ltr" className="text-[11px] text-[#525E5B] mt-0.5">
                        {r.check_in} → {r.check_out} ({r.nights}n)
                      </p>
                    </div>
                    {canManage && (
                      <button type="button" onClick={() => openCheckIn(r)} className={BTN_PRIMARY}>
                        <KeyRound className="h-3.5 w-3.5" />
                        <span>Check In</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* In-House & Departures */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#0F1B1B]/15 pb-3">
              <div className="flex items-center gap-2">
                <LogOut className="h-4 w-4 text-[#8A6B38]" />
                <h2 className="font-serif text-xl text-[#0F1B1B]">
                  In-House &amp; Departures ({data.inHouse?.length || 0})
                </h2>
              </div>
              <span className="text-xs text-[#8A6B38]">
                Due out: {data.departures?.length || 0}
              </span>
            </div>

            {(data.inHouse || []).length === 0 ? (
              <EmptyState title="No in-house guests" description="Guests checked in at reception will appear here for express checkout." />
            ) : (
              <div className="space-y-3">
                {data.inHouse.map((r: any) => {
                  const balance = Math.max(0, Number(r.total_amount) - Number(r.paid_amount));
                  return (
                    <div
                      key={r.id}
                      className="p-4 rounded-md bg-[#EFE9DA]/75 border border-[#0F1B1B]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-[#0F1B1B]">{r.guest_name}</span>
                          <span className="px-2 py-0.5 rounded bg-[#0F1B1B]/10 text-[#0F1B1B] text-[11px] font-semibold">
                            Room {r.room_number || '—'}
                          </span>
                          <StatusBadge label={r.payment_status} />
                        </div>
                        <p className="text-xs text-[#525E5B] mt-1">
                          {r.room_type_name} · Out: <span dir="ltr">{r.check_out}</span>
                        </p>
                        <p dir="ltr" className="text-xs mt-1 tabular-nums">
                          Balance Due:{' '}
                          <span className={balance > 0 ? 'text-amber-800 font-semibold' : 'text-emerald-800'}>
                            {formatCurrency(balance, currency)}
                          </span>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => printFinalInvoice(r)}
                          className={BTN_SECONDARY}
                          title="Print statement"
                        >
                          <Printer className="h-3.5 w-3.5" />
                        </button>
                        {canManage && (
                          <button type="button" onClick={() => openCheckOut(r)} className={BTN_PRIMARY}>
                            <LogOut className="h-3.5 w-3.5" />
                            <span>Check Out</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Check-In Modal */}
      <AdminModal
        open={Boolean(checkInTarget)}
        title={`Check-In · ${checkInTarget?.guest_name || ''}`}
        subtitle={checkInTarget ? `${checkInTarget.reference} · ${checkInTarget.room_type_name}` : ''}
        onClose={() => setCheckInTarget(null)}
        maxWidth="max-w-lg"
      >
        <form onSubmit={confirmCheckIn} className="space-y-4">
          <div>
            <label className={LABEL_CLS}>Assign Physical Room *</label>
            <select
              required
              value={selectedRoomId}
              onChange={(e) => setSelectedRoomId(e.target.value)}
              className={INPUT_CLS}
            >
              <option value="">Select available room...</option>
              {(data?.rooms || [])
                .filter((rm: any) => rm.status !== 'Occupied' && rm.status !== 'Out of Service' && !rm.is_blocked)
                .map((rm: any) => (
                  <option key={rm.id} value={rm.id}>
                    Room {rm.room_number} — {rm.room_type_name} ({rm.status} / {rm.housekeeping_status})
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label className={LABEL_CLS}>Arrival Notes / ID Verification</label>
            <input
              value={arrivalNotes}
              onChange={(e) => setArrivalNotes(e.target.value)}
              placeholder="ID verified, garage keycard handed over..."
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Special Requests</label>
            <input
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              className={INPUT_CLS}
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[#0F1B1B]/15">
            <button type="button" onClick={() => setCheckInTarget(null)} className={BTN_SECONDARY}>Cancel</button>
            <button type="submit" className={BTN_PRIMARY}>Confirm Check-In</button>
          </div>
        </form>
      </AdminModal>

      {/* Check-Out Modal */}
      <AdminModal
        open={Boolean(checkOutTarget)}
        title={`Express Check-Out · ${checkOutTarget?.guest_name || ''}`}
        subtitle={checkOutTarget ? `Room ${checkOutTarget.room_number || '—'} · ${checkOutTarget.reference}` : ''}
        onClose={() => setCheckOutTarget(null)}
        maxWidth="max-w-lg"
      >
        {checkOutTarget && (
          <form onSubmit={confirmCheckOut} className="space-y-4">
            <div className="p-4 rounded bg-[#EFE9DA]/75 border border-[#9A7640]/40 text-xs space-y-1.5 tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#525E5B]">Total Folio</span>
                <span className="text-[#0F1B1B]">{formatCurrency(checkOutTarget.total_amount, currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#525E5B]">Already Paid</span>
                <span className="text-emerald-800">{formatCurrency(checkOutTarget.paid_amount, currency)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#0F1B1B]/15 text-sm font-semibold">
                <span className="text-[#0F1B1B]">Outstanding Balance</span>
                <span className="text-[#8A6B38]">
                  {formatCurrency(Math.max(0, Number(checkOutTarget.total_amount) - Number(checkOutTarget.paid_amount)), currency)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={LABEL_CLS}>Collect Payment Now ({currency})</label>
                <input
                  type="number"
                  min={0}
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Payment Method</label>
                <select value={payMethod} onChange={(e) => setPayMethod(e.target.value)} className={INPUT_CLS}>
                  <option value="Cash">Cash</option>
                  <option value="CIB / Edahabia">CIB / Edahabia</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Visa / Mastercard">Visa / Mastercard</option>
                </select>
              </div>
            </div>

            <div>
              <label className={LABEL_CLS}>Departure Notes</label>
              <input
                value={checkoutNotes}
                onChange={(e) => setCheckoutNotes(e.target.value)}
                placeholder="Keycards returned, minibar checked..."
                className={INPUT_CLS}
              />
            </div>

            <p className="text-[11px] text-[#525E5B]">
              Completing check-out automatically marks Room {checkOutTarget.room_number} as Cleaning / Dirty and opens a high-priority housekeeping turnover task.
            </p>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#0F1B1B]/15">
              <button type="button" onClick={() => setCheckOutTarget(null)} className={BTN_SECONDARY}>Cancel</button>
              <button type="submit" className={BTN_PRIMARY}>Complete Check-Out</button>
            </div>
          </form>
        )}
      </AdminModal>
    </div>
  );
}
