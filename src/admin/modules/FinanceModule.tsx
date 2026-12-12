import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Plus, Download, Printer, Wallet, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { adminFetch, downloadCsv, formatCurrency, printHtmlDocument } from '../api';
import {
  AdminModal,
  BTN_PRIMARY,
  BTN_SECONDARY,
  Card,
  EmptyState,
  INPUT_CLS,
  KpiCard,
  LABEL_CLS,
  LoadingState,
  PageHeader,
  StatusBadge,
} from '../components/AdminUI';
import { HorizontalBarList } from '../components/Charts';

function offset(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function FinanceModule({
  currency,
  canManage,
}: {
  currency: string;
  canManage: boolean;
}) {
  const [startDate, setStartDate] = useState(() => offset(-29));
  const [endDate, setEndDate] = useState(() => offset(0));
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [feedback, setFeedback] = useState('');

  const [form, setForm] = useState({
    type: 'Payment',
    category: 'Accommodation',
    amount: '',
    method: 'Cash',
    notes: '',
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch(`/finance/overview?startDate=${startDate}&endDate=${endDate}`);
      setData(res);
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    load();
  }, [load]);

  const handleRecord = async (e: FormEvent) => {
    e.preventDefault();
    await adminFetch('/payments', {
      method: 'POST',
      body: JSON.stringify({ ...form, amount: Number(form.amount) }),
    });
    setModalOpen(false);
    setForm({ type: 'Payment', category: 'Accommodation', amount: '', method: 'Cash', notes: '' });
    setFeedback('Financial transaction recorded.');
    load();
  };

  const printFinanceReport = () => {
    if (!data) return;
    const s = data.summary;
    const rowsHtml = (data.transactions || [])
      .map(
        (t: any) =>
          `<tr><td>${String(t.created_at).slice(0, 10)}</td><td>${t.reference_code}</td><td>${t.type} · ${t.category}</td><td>${t.method}</td><td style="text-align:right">${formatCurrency(t.amount, currency)}</td></tr>`
      )
      .join('');
    printHtmlDocument(
      `Financial Statement (${startDate} to ${endDate})`,
      `
      <div class="header">
        <div><h1 class="brand">Hotel Dar Diaf</h1><div class="sub">Financial Ledger Statement</div></div>
        <div class="meta">Period: ${startDate} → ${endDate}<br/>Currency: ${currency}</div>
      </div>
      <div class="grid">
        <div class="box"><div class="label">Total Revenue</div><strong>${formatCurrency(s.totalRevenue, currency)}</strong><br/>Received: ${formatCurrency(s.paymentsReceived, currency)}</div>
        <div class="box"><div class="label">Pending / Expenses / Refunds</div>Pending: ${formatCurrency(s.pendingPayments, currency)}<br/>Expenses: ${formatCurrency(s.expenses, currency)} · Refunds: ${formatCurrency(s.refunds, currency)}</div>
      </div>
      <table>
        <thead><tr><th>Date</th><th>Ref</th><th>Type</th><th>Method</th><th style="text-align:right">Amount</th></tr></thead>
        <tbody>${rowsHtml || '<tr><td colspan="5">No transactions in period</td></tr>'}</tbody>
      </table>
      `
    );
  };

  const s = data?.summary;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Accounting & Treasury"
        title="Finance & Payments"
        subtitle="Verified payment ledger, pending reservation balances, refunds, expenses, and revenue breakdowns."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={`${INPUT_CLS} !w-auto py-2 text-xs`} />
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={`${INPUT_CLS} !w-auto py-2 text-xs`} />
            <button
              type="button"
              onClick={() =>
                downloadCsv(
                  `dardiaf-finance-${startDate}-${endDate}.csv`,
                  ['Date', 'Reference', 'Type', 'Category', 'Method', 'Amount', 'Currency', 'Status', 'Reservation', 'Guest', 'Notes'],
                  (data?.transactions || []).map((t: any) => [
                    t.created_at,
                    t.reference_code,
                    t.type,
                    t.category,
                    t.method,
                    t.amount,
                    t.currency,
                    t.status,
                    t.reservation_ref || '',
                    t.guest_name || '',
                    t.notes || '',
                  ])
                )
              }
              className={BTN_SECONDARY}
            >
              <Download className="h-3.5 w-3.5" />
              <span>CSV</span>
            </button>
            <button type="button" onClick={printFinanceReport} className={BTN_SECONDARY}>
              <Printer className="h-3.5 w-3.5" />
              <span>Print / PDF</span>
            </button>
            {canManage && (
              <button type="button" onClick={() => setModalOpen(true)} className={BTN_PRIMARY}>
                <Plus className="h-4 w-4" />
                <span>Record Entry</span>
              </button>
            )}
          </div>
        }
      />

      {feedback && (
        <div className="px-4 py-3 rounded-[4px] bg-emerald-50 border border-emerald-300 text-sm text-emerald-800">{feedback}</div>
      )}

      {loading || !data ? (
        <LoadingState />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <KpiCard accent label="Net Revenue" value={formatCurrency(s.totalRevenue, currency)} icon={<Wallet className="h-4 w-4" />} />
            <KpiCard label="Payments Received" value={formatCurrency(s.paymentsReceived, currency)} icon={<ArrowUpRight className="h-4 w-4 text-emerald-700" />} />
            <KpiCard label="Pending Balances" value={formatCurrency(s.pendingPayments, currency)} sublabel="Unpaid active stays" />
            <KpiCard label="Refunds" value={formatCurrency(s.refunds, currency)} />
            <KpiCard label="Operating Expenses" value={formatCurrency(s.expenses, currency)} sublabel={`Net: ${formatCurrency(s.netProfit, currency)}`} icon={<ArrowDownRight className="h-4 w-4 text-orange-400" />} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6">
              <h2 className="font-serif text-xl text-[#0F1B1B] mb-4">Revenue by Residence Type</h2>
              <HorizontalBarList
                items={(data.byRoomType || []).map((r: any) => ({
                  label: r.name,
                  value: Number(r.paid_revenue || 0),
                  sublabel: `${r.bookings} booking(s)`,
                }))}
                formatValue={(v) => formatCurrency(v, currency)}
              />
            </Card>

            <Card className="p-6">
              <h2 className="font-serif text-xl text-[#0F1B1B] mb-4">Payments by Method</h2>
              <HorizontalBarList
                items={(data.byMethod || []).map((m: any) => ({
                  label: m.method,
                  value: Number(m.total || 0),
                  sublabel: `${m.count} tx`,
                }))}
                formatValue={(v) => formatCurrency(v, currency)}
              />
            </Card>
          </div>

          <Card className="overflow-hidden">
            <div className="px-6 py-4 border-b border-[#0F1B1B]/15">
              <h2 className="font-serif text-xl text-[#0F1B1B]">Transaction Ledger</h2>
            </div>
            {(data.transactions || []).length === 0 ? (
              <div className="p-6">
                <EmptyState title="No financial transactions in this date range" description="Payments recorded on reservations, restaurant orders, and expenses will appear here." />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-[#EFE9DA]/75 border-b border-[#0F1B1B]/15 text-[11px] uppercase tracking-[0.1em] text-[#525E5B]">
                    <tr>
                      <th className="px-4 py-3 text-start">Date</th>
                      <th className="px-4 py-3 text-start">Reference</th>
                      <th className="px-4 py-3 text-start">Type / Category</th>
                      <th className="px-4 py-3 text-start">Guest / Stay</th>
                      <th className="px-4 py-3 text-start">Method</th>
                      <th className="px-4 py-3 text-end">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0F1B1B]/10">
                    {data.transactions.map((t: any) => (
                      <tr key={t.id}>
                        <td dir="ltr" className="px-4 py-3 text-xs text-[#525E5B] tabular-nums">{String(t.created_at).slice(0, 16)}</td>
                        <td dir="ltr" className="px-4 py-3 font-mono text-xs text-[#8A6B38]">{t.reference_code}</td>
                        <td className="px-4 py-3 text-xs">
                          <StatusBadge label={t.type} />
                          <span className="ms-2 text-[#243633]">{t.category}</span>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#243633]">
                          {t.guest_name || '—'} {t.reservation_ref ? <span className="text-[#525E5B]">({t.reservation_ref})</span> : ''}
                        </td>
                        <td className="px-4 py-3 text-xs text-[#525E5B]">{t.method}</td>
                        <td dir="ltr" className={`px-4 py-3 text-end font-semibold tabular-nums ${t.type === 'Expense' || t.type === 'Refund' ? 'text-rose-700' : 'text-emerald-800'}`}>
                          {t.type === 'Expense' || t.type === 'Refund' ? '-' : '+'}
                          {formatCurrency(t.amount, currency)}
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

      <AdminModal open={modalOpen} title="Record Financial Transaction" onClose={() => setModalOpen(false)} maxWidth="max-w-md">
        <form onSubmit={handleRecord} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLS}>Entry Type</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className={INPUT_CLS}>
                <option value="Payment">Payment</option>
                <option value="Deposit">Deposit</option>
                <option value="Restaurant">Restaurant Sale</option>
                <option value="Service">Hotel Service</option>
                <option value="Expense">Operating Expense</option>
                <option value="Refund">Refund</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Method</label>
              <select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} className={INPUT_CLS}>
                <option value="Cash">Cash</option>
                <option value="CIB / Edahabia">CIB / Edahabia</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Visa / Mastercard">Visa / Mastercard</option>
              </select>
            </div>
          </div>
          <div>
            <label className={LABEL_CLS}>Category</label>
            <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Utilities, Supplies, Accommodation..." className={INPUT_CLS} />
          </div>
          <div>
            <label className={LABEL_CLS}>Amount ({currency}) *</label>
            <input type="number" required min={1} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className={INPUT_CLS} />
          </div>
          <div>
            <label className={LABEL_CLS}>Notes</label>
            <input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={INPUT_CLS} />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[#0F1B1B]/15">
            <button type="button" onClick={() => setModalOpen(false)} className={BTN_SECONDARY}>Cancel</button>
            <button type="submit" className={BTN_PRIMARY}>Record Entry</button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
