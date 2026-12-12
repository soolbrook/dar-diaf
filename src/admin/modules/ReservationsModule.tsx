import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Eye,
  Printer,
  CheckCircle2,
  XCircle,
  CreditCard,
  Download,
  BedDouble,
} from 'lucide-react';
import { adminFetch, downloadCsv, formatCurrency, printHtmlDocument } from '../api';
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

const STATUSES = ['All', 'Pending', 'Confirmed', 'Rejected', 'Checked In', 'Checked Out', 'Cancelled', 'No Show'];
const PAY_STATUSES = ['All', 'Unpaid', 'Partial', 'Paid', 'Refunded'];

function todayOffset(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function ReservationsModule({
  currency,
  canManage,
  openCreateTrigger = 0,
}: {
  currency: string;
  canManage: boolean;
  openCreateTrigger?: number;
}) {
  const [reservations, setReservations] = useState<any[]>([]);
  const [roomTypes, setRoomTypes] = useState<any[]>([]);
  const [guests, setGuests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters & Pagination
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [payFilter, setPayFilter] = useState('All');
  const [roomTypeFilter, setRoomTypeFilter] = useState('All');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // Modals
  const [createOpen, setCreateOpen] = useState(false);
  const [detailData, setDetailData] = useState<any>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  // Create Form State
  const [form, setForm] = useState({
    guestId: '',
    guestName: '',
    guestEmail: '',
    guestPhone: '',
    nationality: 'Algerian',
    roomTypeId: '',
    checkIn: todayOffset(0),
    checkOut: todayOffset(2),
    adults: 2,
    children: 0,
    promoCode: '',
    status: 'Confirmed',
    source: 'Direct',
    specialRequests: '',
    initialDeposit: '',
    depositMethod: 'Cash',
  });

  // Payment / Charge sub-forms in detail modal
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('Cash');
  const [payType, setPayType] = useState<'Payment' | 'Deposit' | 'Refund'>('Payment');
  const [payNotes, setPayNotes] = useState('');
  const [chargeDesc, setChargeDesc] = useState('');
  const [chargeAmt, setChargeAmt] = useState('');

  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set('search', search.trim());
      if (statusFilter !== 'All') qs.set('status', statusFilter);
      if (payFilter !== 'All') qs.set('paymentStatus', payFilter);
      if (roomTypeFilter !== 'All') qs.set('roomTypeId', roomTypeFilter);

      const [resData, roomData, guestData] = await Promise.all([
        adminFetch(`/reservations?${qs.toString()}`),
        adminFetch('/rooms/overview').catch(() => ({ roomTypes: [] })),
        adminFetch('/guests').catch(() => ({ guests: [] })),
      ]);
      setReservations(resData.reservations || []);
      setRoomTypes(roomData.roomTypes || []);
      setGuests(guestData.guests || []);
      setForm((prev) => ({
        ...prev,
        roomTypeId: prev.roomTypeId || roomData.roomTypes?.[0]?.id || '',
      }));
    } catch (err: any) {
      setError(err?.message || 'Failed to load reservations');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, payFilter, roomTypeFilter]);

  useEffect(() => {
    loadList();
  }, [loadList]);

  useEffect(() => {
    if (openCreateTrigger > 0 && canManage) {
      setCreateOpen(true);
    }
  }, [openCreateTrigger, canManage]);

  const openDetails = async (id: number) => {
    setDetailLoading(true);
    setError('');
    try {
      const data = await adminFetch(`/reservations/${id}`);
      setDetailData(data);
      const balance = Math.max(0, Number(data.reservation.total_amount) - Number(data.reservation.paid_amount));
      setPayAmount(balance > 0 ? String(balance) : '');
    } catch (err: any) {
      setError(err?.message || 'Failed to load reservation details');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const created = await adminFetch('/reservations', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          guestId: form.guestId ? Number(form.guestId) : undefined,
          initialDeposit: form.initialDeposit ? Number(form.initialDeposit) : 0,
        }),
      });
      setCreateOpen(false);
      setFeedback(`Reservation ${created.reference} created successfully.`);
      setForm((f) => ({
        ...f,
        guestId: '',
        guestName: '',
        guestEmail: '',
        guestPhone: '',
        specialRequests: '',
        initialDeposit: '',
      }));
      loadList();
    } catch (err: any) {
      setError(err?.message || 'Could not create reservation');
    }
  };

  const handleStatusChange = async (id: number, status: string) => {
    setError('');
    try {
      await adminFetch(`/reservations/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setFeedback(`Reservation status updated to ${status}.`);
      loadList();
      if (detailData?.reservation?.id === id) {
        openDetails(id);
      }
    } catch (err: any) {
      setError(err?.message || 'Status update failed');
    }
  };

  const handleAssignRoom = async (id: number, roomId: string) => {
    try {
      await adminFetch(`/reservations/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ roomId: roomId ? Number(roomId) : null }),
      });
      setFeedback('Room assignment updated.');
      loadList();
      openDetails(id);
    } catch (err: any) {
      setError(err?.message || 'Room assignment failed');
    }
  };

  const handleRecordPayment = async (e: FormEvent) => {
    e.preventDefault();
    if (!detailData) return;
    try {
      await adminFetch('/payments', {
        method: 'POST',
        body: JSON.stringify({
          reservation_id: detailData.reservation.id,
          guest_id: detailData.reservation.guest_id,
          type: payType,
          category: 'Accommodation',
          amount: Number(payAmount),
          method: payMethod,
          notes: payNotes,
        }),
      });
      setPayNotes('');
      setFeedback(`${payType} recorded and folio updated.`);
      loadList();
      openDetails(detailData.reservation.id);
    } catch (err: any) {
      setError(err?.message || 'Payment failed');
    }
  };

  const handleAddCharge = async (e: FormEvent) => {
    e.preventDefault();
    if (!detailData) return;
    try {
      await adminFetch(`/reservations/${detailData.reservation.id}/charges`, {
        method: 'POST',
        body: JSON.stringify({ description: chargeDesc, amount: Number(chargeAmt), category: 'Extra' }),
      });
      setChargeDesc('');
      setChargeAmt('');
      setFeedback('Extra charge added to reservation folio.');
      loadList();
      openDetails(detailData.reservation.id);
    } catch (err: any) {
      setError(err?.message || 'Could not add charge');
    }
  };

  const printInvoice = (detail: any) => {
    const r = detail.reservation;
    const balance = Math.max(0, Number(r.total_amount) - Number(r.paid_amount));
    const chargeRows = (detail.charges || [])
      .map(
        (c: any) =>
          `<tr><td>${c.description} (${c.category})</td><td style="text-align:right">${formatCurrency(c.amount, currency)}</td></tr>`
      )
      .join('');
    printHtmlDocument(
      `Invoice ${r.reference}`,
      `
      <div class="header">
        <div>
          <h1 class="brand">Hotel Dar Diaf</h1>
          <div class="sub">Appart Hôtel · Bouchaoui 3, Chéraga, Algiers</div>
        </div>
        <div class="meta">
          <strong>Booking Confirmation &amp; Invoice</strong><br/>
          Reference: <strong>${r.reference}</strong><br/>
          Status: ${r.status} · Payment: ${r.payment_status}
        </div>
      </div>
      <div class="grid">
        <div class="box">
          <div class="label">Guest Information</div>
          <strong>${r.guest_name}</strong><br/>
          ${r.guest_email || ''}<br/>
          ${r.guest_phone || ''}<br/>
          ${r.nationality || ''}
        </div>
        <div class="box">
          <div class="label">Stay Summary</div>
          <strong>${r.room_type_name}</strong> ${r.room_number ? `(Room ${r.room_number})` : ''}<br/>
          Check-In: ${r.check_in} · Check-Out: ${r.check_out}<br/>
          ${r.nights} Night(s) · ${r.adults} Adult(s)${r.children ? `, ${r.children} Child(ren)` : ''}
        </div>
      </div>
      <table>
        <thead><tr><th>Description</th><th style="text-align:right">Amount</th></tr></thead>
        <tbody>
          <tr><td>Accommodation (${r.nights} nights · ${r.room_type_name})</td><td style="text-align:right">${formatCurrency(r.room_subtotal, currency)}</td></tr>
          ${r.discount_amount > 0 ? `<tr><td>Promotional Discount (${r.promo_code})</td><td style="text-align:right">-${formatCurrency(r.discount_amount, currency)}</td></tr>` : ''}
          ${r.addons_subtotal > 0 ? `<tr><td>Curated Enhancements &amp; Add-ons</td><td style="text-align:right">${formatCurrency(r.addons_subtotal, currency)}</td></tr>` : ''}
          ${chargeRows}
          <tr><td>Taxes &amp; Service Fees</td><td style="text-align:right">${formatCurrency(r.tax_amount, currency)}</td></tr>
          <tr class="total-row"><td>Total Folio</td><td style="text-align:right">${formatCurrency(r.total_amount, currency)}</td></tr>
          <tr><td>Payments Received</td><td style="text-align:right">${formatCurrency(r.paid_amount, currency)}</td></tr>
          <tr><td><strong>Balance Due</strong></td><td style="text-align:right"><strong>${formatCurrency(balance, currency)}</strong></td></tr>
        </tbody>
      </table>
      `
    );
  };

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return reservations.slice(start, start + pageSize);
  }, [reservations, page]);
  const totalPages = Math.max(1, Math.ceil(reservations.length / pageSize));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Reservations Desk"
        title="Reservations Management"
        subtitle="Manage bookings from the public website and direct desk, assign rooms, record payments, and print invoices."
        actions={
          <>
            <button
              type="button"
              onClick={() =>
                downloadCsv(
                  'dardiaf-reservations.csv',
                  ['Reference', 'Guest', 'Phone', 'Email', 'Residence', 'Room #', 'Check-In', 'Check-Out', 'Nights', 'Total', 'Paid', 'Payment Status', 'Status', 'Source'],
                  reservations.map((r) => [
                    r.reference,
                    r.guest_name,
                    r.guest_phone,
                    r.guest_email,
                    r.room_type_name,
                    r.room_number || '',
                    r.check_in,
                    r.check_out,
                    r.nights,
                    r.total_amount,
                    r.paid_amount,
                    r.payment_status,
                    r.status,
                    r.source,
                  ])
                )
              }
              className={BTN_SECONDARY}
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>
            {canManage && (
              <button type="button" onClick={() => setCreateOpen(true)} className={BTN_PRIMARY}>
                <Plus className="h-4 w-4" />
                <span>New Reservation</span>
              </button>
            )}
          </>
        }
      />

      {feedback && (
        <div className="px-4 py-3 rounded-[4px] bg-emerald-50 border border-emerald-300 text-sm text-emerald-800 flex items-center justify-between">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback('')} className="text-xs underline">
            Dismiss
          </button>
        </div>
      )}
      {error && (
        <div className="px-4 py-3 rounded-[4px] bg-rose-50 border border-rose-300 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Search & Filter Bar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="h-4 w-4 text-[#525E5B] absolute start-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search guest, ref KL-..., phone, or email..."
              className={`${INPUT_CLS} ps-9`}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className={INPUT_CLS}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                Status: {s}
              </option>
            ))}
          </select>
          <select
            value={payFilter}
            onChange={(e) => {
              setPayFilter(e.target.value);
              setPage(1);
            }}
            className={INPUT_CLS}
          >
            {PAY_STATUSES.map((s) => (
              <option key={s} value={s}>
                Payment: {s}
              </option>
            ))}
          </select>
          <select
            value={roomTypeFilter}
            onChange={(e) => {
              setRoomTypeFilter(e.target.value);
              setPage(1);
            }}
            className={INPUT_CLS}
          >
            <option value="All">All Room Types</option>
            {roomTypes.map((rt) => (
              <option key={rt.id} value={rt.id}>
                {rt.name}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Reservations Table */}
      <Card className="overflow-hidden">
        {loading ? (
          <LoadingState label="Loading reservations..." />
        ) : reservations.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No matching reservations"
              description="Create a reservation manually or wait for bookings submitted from the public website."
              action={
                canManage && (
                  <button type="button" onClick={() => setCreateOpen(true)} className={BTN_PRIMARY}>
                    <Plus className="h-4 w-4" />
                    <span>Create Reservation</span>
                  </button>
                )
              }
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#EFE9DA]/75 border-b border-[#0F1B1B]/15 text-[11px] uppercase tracking-[0.1em] text-[#525E5B]">
                  <tr>
                    <th className="px-4 py-3 text-start">Ref / Source</th>
                    <th className="px-4 py-3 text-start">Guest</th>
                    <th className="px-4 py-3 text-start">Residence &amp; Room</th>
                    <th className="px-4 py-3 text-start">Stay Dates</th>
                    <th className="px-4 py-3 text-end">Total / Paid</th>
                    <th className="px-4 py-3 text-center">Payment</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    <th className="px-4 py-3 text-end">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0F1B1B]/10">
                  {paginated.map((r) => (
                    <tr key={r.id} className="hover:bg-[#EFE9DA]/80">
                      <td className="px-4 py-3.5">
                        <p dir="ltr" className="font-mono text-xs text-[#8A6B38] font-semibold">
                          {r.reference}
                        </p>
                        <p className="text-[11px] text-[#525E5B]">{r.source}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[#0F1B1B]">{r.guest_name}</p>
                        <p dir="ltr" className="text-xs text-[#525E5B]">
                          {r.guest_phone || r.guest_email}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-[#243633]">{r.room_type_name}</p>
                        <p className="text-xs text-[#525E5B]">
                          {r.room_number ? (
                            <span className="text-[#8A6B38]">Room {r.room_number}</span>
                          ) : (
                            'Unassigned'
                          )}
                        </p>
                      </td>
                      <td dir="ltr" className="px-4 py-3.5 text-xs text-[#243633] tabular-nums">
                        <p>{r.check_in} → {r.check_out}</p>
                        <p className="text-[#525E5B]">{r.nights} night(s) · {r.adults}A{r.children ? ` ${r.children}C` : ''}</p>
                      </td>
                      <td dir="ltr" className="px-4 py-3.5 text-end tabular-nums">
                        <p className="font-medium text-[#0F1B1B]">{formatCurrency(r.total_amount, currency)}</p>
                        <p className="text-xs text-emerald-700/90">Paid: {formatCurrency(r.paid_amount, currency)}</p>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <StatusBadge label={r.payment_status} />
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <StatusBadge label={r.status} />
                      </td>
                      <td className="px-4 py-3.5 text-end">
                        <div className="inline-flex items-center gap-1.5">
                          {canManage && r.status === 'Pending' && (
                            <>
                              <button
                                type="button"
                                title="Approve / Confirm booking"
                                onClick={() => handleStatusChange(r.id, 'Confirmed')}
                                className="p-1.5 rounded bg-emerald-500/15 text-emerald-800 hover:bg-emerald-500/25"
                              >
                                <CheckCircle2 className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                title="Reject booking request"
                                onClick={() => handleStatusChange(r.id, 'Rejected')}
                                className="p-1.5 rounded bg-rose-500/15 text-rose-700 hover:bg-rose-500/25"
                              >
                                <XCircle className="h-4 w-4" />
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            title="Inspect folio & actions"
                            onClick={() => openDetails(r.id)}
                            className="p-1.5 rounded bg-[#EFE9DA]/75 border border-[#0F1B1B]/15 text-[#0F1B1B] hover:border-[#0F1B1B] hover:text-[#8A6B38]"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-[#0F1B1B]/15 text-xs text-[#525E5B]">
                <span>
                  Page {page} of {totalPages} ({reservations.length} reservations)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className={BTN_SECONDARY}
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className={BTN_SECONDARY}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      {/* Create Reservation Modal */}
      <AdminModal
        open={createOpen}
        title="Create Manual Reservation"
        subtitle="Creates a live reservation synced with room inventory, guest CRM, and finance."
        onClose={() => setCreateOpen(false)}
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className={LABEL_CLS}>Existing Guest (Optional)</label>
              <select
                value={form.guestId}
                onChange={(e) => setForm({ ...form, guestId: e.target.value })}
                className={INPUT_CLS}
              >
                <option value="">— Create New Guest Profile —</option>
                {guests.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.full_name} ({g.phone || g.email})
                  </option>
                ))}
              </select>
            </div>

            {!form.guestId && (
              <>
                <div>
                  <label className={LABEL_CLS}>Guest Full Name *</label>
                  <input
                    required
                    value={form.guestName}
                    onChange={(e) => setForm({ ...form, guestName: e.target.value })}
                    placeholder="Amine Benali"
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Phone</label>
                  <input
                    dir="ltr"
                    value={form.guestPhone}
                    onChange={(e) => setForm({ ...form, guestPhone: e.target.value })}
                    placeholder="0558 00 00 00"
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Email</label>
                  <input
                    type="email"
                    dir="ltr"
                    value={form.guestEmail}
                    onChange={(e) => setForm({ ...form, guestEmail: e.target.value })}
                    placeholder="guest@example.com"
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Nationality</label>
                  <input
                    value={form.nationality}
                    onChange={(e) => setForm({ ...form, nationality: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
              </>
            )}

            <div className="sm:col-span-2">
              <label className={LABEL_CLS}>Residence / Room Type *</label>
              <select
                required
                value={form.roomTypeId}
                onChange={(e) => setForm({ ...form, roomTypeId: e.target.value })}
                className={INPUT_CLS}
              >
                {roomTypes.map((rt) => (
                  <option key={rt.id} value={rt.id}>
                    {rt.name} — {formatCurrency(rt.base_price, currency)} / night
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={LABEL_CLS}>Check-In *</label>
              <input
                type="date"
                required
                value={form.checkIn}
                onChange={(e) => setForm({ ...form, checkIn: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Check-Out *</label>
              <input
                type="date"
                required
                min={form.checkIn}
                value={form.checkOut}
                onChange={(e) => setForm({ ...form, checkOut: e.target.value })}
                className={INPUT_CLS}
              />
            </div>

            <div>
              <label className={LABEL_CLS}>Adults</label>
              <input
                type="number"
                min={1}
                max={8}
                value={form.adults}
                onChange={(e) => setForm({ ...form, adults: Number(e.target.value) })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Children</label>
              <input
                type="number"
                min={0}
                max={6}
                value={form.children}
                onChange={(e) => setForm({ ...form, children: Number(e.target.value) })}
                className={INPUT_CLS}
              />
            </div>

            <div>
              <label className={LABEL_CLS}>Booking Source</label>
              <select
                value={form.source}
                onChange={(e) => setForm({ ...form, source: e.target.value })}
                className={INPUT_CLS}
              >
                <option value="Direct">Direct Desk</option>
                <option value="Phone">Phone</option>
                <option value="Walk-In">Walk-In</option>
                <option value="Website">Website</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Initial Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className={INPUT_CLS}
              >
                <option value="Confirmed">Confirmed</option>
                <option value="Pending">Pending</option>
              </select>
            </div>

            <div>
              <label className={LABEL_CLS}>Initial Deposit Received ({currency})</label>
              <input
                type="number"
                min={0}
                value={form.initialDeposit}
                onChange={(e) => setForm({ ...form, initialDeposit: e.target.value })}
                placeholder="0 (unpaid)"
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Deposit Method</label>
              <select
                value={form.depositMethod}
                onChange={(e) => setForm({ ...form, depositMethod: e.target.value })}
                className={INPUT_CLS}
              >
                <option value="Cash">Cash</option>
                <option value="CIB / Edahabia">CIB / Edahabia</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Visa / Mastercard">Visa / Mastercard</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className={LABEL_CLS}>Special Requests</label>
              <input
                value={form.specialRequests}
                onChange={(e) => setForm({ ...form, specialRequests: e.target.value })}
                placeholder="Airport pickup, high floor, baby crib..."
                className={INPUT_CLS}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-[#0F1B1B]/15">
            <button type="button" onClick={() => setCreateOpen(false)} className={BTN_SECONDARY}>
              Cancel
            </button>
            <button type="submit" className={BTN_PRIMARY}>
              Create Reservation
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Reservation Detail & Folio Modal */}
      <AdminModal
        open={Boolean(detailData) || detailLoading}
        title={detailData ? `Reservation ${detailData.reservation.reference}` : 'Loading...'}
        subtitle={
          detailData
            ? `${detailData.reservation.guest_name} · ${detailData.reservation.room_type_name}`
            : ''
        }
        onClose={() => setDetailData(null)}
        maxWidth="max-w-4xl"
      >
        {detailLoading || !detailData ? (
          <LoadingState />
        ) : (
          <div className="space-y-6">
            {/* Top Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#0F1B1B]/15">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge label={detailData.reservation.status} />
                <StatusBadge label={detailData.reservation.payment_status} />
                <span className="text-xs text-[#525E5B]">Source: {detailData.reservation.source}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => printInvoice(detailData)}
                  className={BTN_SECONDARY}
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Print Confirmation / Invoice</span>
                </button>
                {canManage && detailData.reservation.status === 'Pending' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleStatusChange(detailData.reservation.id, 'Confirmed')}
                      className={BTN_PRIMARY}
                    >
                      Approve &amp; Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStatusChange(detailData.reservation.id, 'Rejected')}
                      className={BTN_DANGER}
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Reject Request</span>
                    </button>
                  </>
                )}
                {canManage &&
                  !['Pending', 'Rejected', 'Cancelled', 'Checked Out', 'No Show'].includes(detailData.reservation.status) && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(detailData.reservation.id, 'Cancelled')}
                      className={BTN_DANGER}
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Cancel</span>
                    </button>
                  )}
              </div>
            </div>

            {/* Summary Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-md bg-[#EFE9DA]/75 border border-[#0F1B1B]/15 text-xs space-y-1.5">
                <p className="uppercase tracking-[0.12em] text-[#8A6B38] font-semibold">Guest</p>
                <p className="text-sm font-medium text-[#0F1B1B]">{detailData.reservation.guest_name}</p>
                <p dir="ltr" className="text-[#525E5B]">{detailData.reservation.guest_email || '—'}</p>
                <p dir="ltr" className="text-[#525E5B]">{detailData.reservation.guest_phone || '—'}</p>
                <p className="text-[#525E5B]">{detailData.reservation.nationality}</p>
              </div>

              <div className="p-4 rounded-md bg-[#EFE9DA]/75 border border-[#0F1B1B]/15 text-xs space-y-2">
                <p className="uppercase tracking-[0.12em] text-[#8A6B38] font-semibold">Room &amp; Status</p>
                <p className="text-sm text-[#0F1B1B]">{detailData.reservation.room_type_name}</p>
                <p dir="ltr" className="text-[#525E5B]">
                  {detailData.reservation.check_in} → {detailData.reservation.check_out} ({detailData.reservation.nights}n)
                </p>
                {canManage && (
                  <div className="pt-1 flex items-center gap-2">
                    <BedDouble className="h-3.5 w-3.5 text-[#8A6B38] shrink-0" />
                    <select
                      value={detailData.reservation.room_id || ''}
                      onChange={(e) => handleAssignRoom(detailData.reservation.id, e.target.value)}
                      className={`${INPUT_CLS} !py-1.5 text-xs`}
                    >
                      <option value="">Unassigned</option>
                      {detailData.reservation.room_id && (
                        <option value={detailData.reservation.room_id}>
                          Room {detailData.reservation.room_number} (Current)
                        </option>
                      )}
                      {(detailData.availableRooms || [])
                        .filter((rm: any) => rm.id !== detailData.reservation.room_id)
                        .map((rm: any) => (
                          <option key={rm.id} value={rm.id}>
                            Room {rm.room_number} (Floor {rm.floor})
                          </option>
                        ))}
                    </select>
                  </div>
                )}
                {canManage && (
                  <select
                    value={detailData.reservation.status}
                    onChange={(e) => handleStatusChange(detailData.reservation.id, e.target.value)}
                    className={`${INPUT_CLS} !py-1.5 text-xs`}
                  >
                    {STATUSES.filter((s) => s !== 'All').map((s) => (
                      <option key={s} value={s}>
                        Set Status: {s}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="p-4 rounded-md bg-[#EFE9DA]/75 border border-[#9A7640]/35 text-xs space-y-1.5 tabular-nums">
                <p className="uppercase tracking-[0.12em] text-[#8A6B38] font-semibold">Folio Balance</p>
                <div className="flex justify-between text-[#243633]">
                  <span>Room Subtotal</span>
                  <span>{formatCurrency(detailData.reservation.room_subtotal, currency)}</span>
                </div>
                {detailData.reservation.discount_amount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount</span>
                    <span>-{formatCurrency(detailData.reservation.discount_amount, currency)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#243633]">
                  <span>Extras &amp; Add-ons</span>
                  <span>
                    {formatCurrency(
                      Number(detailData.reservation.addons_subtotal) + Number(detailData.reservation.extra_charges),
                      currency
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-[#525E5B]">
                  <span>Taxes</span>
                  <span>{formatCurrency(detailData.reservation.tax_amount, currency)}</span>
                </div>
                <div className="pt-2 border-t border-[#0F1B1B]/15 flex justify-between text-sm font-semibold text-[#0F1B1B]">
                  <span>Total</span>
                  <span className="text-[#8A6B38]">{formatCurrency(detailData.reservation.total_amount, currency)}</span>
                </div>
                <div className="flex justify-between text-emerald-800">
                  <span>Recorded Paid</span>
                  <span>{formatCurrency(detailData.reservation.paid_amount, currency)}</span>
                </div>
                <div className="flex justify-between font-semibold text-amber-800">
                  <span>Balance Due</span>
                  <span>
                    {formatCurrency(
                      Math.max(0, Number(detailData.reservation.total_amount) - Number(detailData.reservation.paid_amount)),
                      currency
                    )}
                  </span>
                </div>
              </div>
            </div>

            {detailData.reservation.special_requests && (
              <div className="p-3.5 rounded-[4px] bg-[#EFE9DA]/75 border border-[#0F1B1B]/15 text-xs">
                <span className="text-[#8A6B38] font-semibold uppercase tracking-wider me-2">Special Requests:</span>
                <span className="text-[#243633]">{detailData.reservation.special_requests}</span>
              </div>
            )}

            {/* Payments & Extra Charges */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8A6B38]">
                  Record Payment / Deposit / Refund
                </h3>
                {canManage && (
                  <form onSubmit={handleRecordPayment} className="p-4 rounded-md bg-[#EFE9DA]/75 border border-[#0F1B1B]/15 space-y-3">
                    <div className="grid grid-cols-2 gap-2.5">
                      <select
                        value={payType}
                        onChange={(e) => setPayType(e.target.value as any)}
                        className={INPUT_CLS}
                      >
                        <option value="Payment">Payment</option>
                        <option value="Deposit">Deposit</option>
                        <option value="Refund">Refund</option>
                      </select>
                      <select
                        value={payMethod}
                        onChange={(e) => setPayMethod(e.target.value)}
                        className={INPUT_CLS}
                      >
                        <option value="Cash">Cash</option>
                        <option value="CIB / Edahabia">CIB / Edahabia</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                        <option value="Visa / Mastercard">Visa / Mastercard</option>
                      </select>
                    </div>
                    <input
                      type="number"
                      required
                      min={1}
                      value={payAmount}
                      onChange={(e) => setPayAmount(e.target.value)}
                      placeholder={`Amount (${currency})`}
                      className={INPUT_CLS}
                    />
                    <input
                      value={payNotes}
                      onChange={(e) => setPayNotes(e.target.value)}
                      placeholder="Receipt note (optional)"
                      className={INPUT_CLS}
                    />
                    <button type="submit" className={`${BTN_PRIMARY} w-full`}>
                      <CreditCard className="h-3.5 w-3.5" />
                      <span>Record {payType}</span>
                    </button>
                  </form>
                )}

                <div className="space-y-2">
                  {(detailData.payments || []).map((p: any) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between p-3 rounded bg-[#EFE9DA]/75 border border-[#0F1B1B]/12 text-xs"
                    >
                      <div>
                        <p className="text-[#0F1B1B] font-medium">
                          {p.type} · {p.method}
                        </p>
                        <p className="text-[#525E5B]">{p.reference_code} · {String(p.created_at).slice(0, 16)}</p>
                      </div>
                      <span dir="ltr" className="font-semibold text-[#8A6B38] tabular-nums">
                        {p.type === 'Refund' ? '-' : '+'}
                        {formatCurrency(p.amount, currency)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8A6B38]">
                  Additional Charges (Minibar / Services)
                </h3>
                {canManage && (
                  <form onSubmit={handleAddCharge} className="p-4 rounded-md bg-[#EFE9DA]/75 border border-[#0F1B1B]/15 space-y-3">
                    <input
                      required
                      value={chargeDesc}
                      onChange={(e) => setChargeDesc(e.target.value)}
                      placeholder="e.g., Airport transfer, Laundry, Late checkout"
                      className={INPUT_CLS}
                    />
                    <input
                      type="number"
                      required
                      min={1}
                      value={chargeAmt}
                      onChange={(e) => setChargeAmt(e.target.value)}
                      placeholder={`Amount (${currency})`}
                      className={INPUT_CLS}
                    />
                    <button type="submit" className={`${BTN_SECONDARY} w-full`}>
                      Add Charge to Folio
                    </button>
                  </form>
                )}

                <div className="space-y-2">
                  {(detailData.charges || []).map((c: any) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between p-3 rounded bg-[#EFE9DA]/75 border border-[#0F1B1B]/12 text-xs"
                    >
                      <div>
                        <p className="text-[#0F1B1B]">{c.description}</p>
                        <p className="text-[#525E5B]">{c.category}</p>
                      </div>
                      <span dir="ltr" className="text-[#8A6B38] tabular-nums">
                        {formatCurrency(c.amount, currency)}
                      </span>
                    </div>
                  ))}
                  {(detailData.charges || []).length === 0 && (
                    <p className="text-xs text-[#525E5B] py-3">No extra folio charges.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </AdminModal>
    </div>
  );
}
