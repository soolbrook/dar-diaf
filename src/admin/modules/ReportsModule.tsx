import { useCallback, useEffect, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { adminFetch, downloadCsv, formatCurrency, printHtmlDocument } from '../api';
import { BTN_SECONDARY, Card, INPUT_CLS, KpiCard, LoadingState, PageHeader } from '../components/AdminUI';
import { HorizontalBarList } from '../components/Charts';

function offset(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function ReportsModule({ currency }: { currency: string }) {
  const [startDate, setStartDate] = useState(() => offset(-29));
  const [endDate, setEndDate] = useState(() => offset(0));
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch(`/reports?startDate=${startDate}&endDate=${endDate}`);
      setData(res);
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    load();
  }, [load]);

  const exportPerformanceCsv = () => {
    if (!data) return;
    downloadCsv(
      `dardiaf-report-${startDate}-${endDate}.csv`,
      ['Residence Type', 'Units', 'Bookings', 'Nights Sold', 'Gross Booked', 'Collected Revenue'],
      (data.roomPerformance || []).map((r: any) => [
        r.name,
        r.units,
        r.bookings,
        r.nights_sold,
        r.gross_revenue,
        r.collected_revenue,
      ])
    );
  };

  const printExecutiveReport = () => {
    if (!data) return;
    const k = data.kpis;
    const rows = (data.roomPerformance || [])
      .map(
        (r: any) =>
          `<tr><td>${r.name}</td><td>${r.units}</td><td>${r.bookings}</td><td>${r.nights_sold}</td><td style="text-align:right">${formatCurrency(r.gross_revenue, currency)}</td><td style="text-align:right">${formatCurrency(r.collected_revenue, currency)}</td></tr>`
      )
      .join('');
    printHtmlDocument(
      `Executive Hotel Analytics (${startDate} – ${endDate})`,
      `
      <div class="header">
        <div><h1 class="brand">Hotel Dar Diaf</h1><div class="sub">Executive Analytics Report</div></div>
        <div class="meta">${startDate} → ${endDate} (${data.dateRange.rangeDays} days)</div>
      </div>
      <div class="grid">
        <div class="box"><div class="label">Performance</div>Occupancy: <strong>${k.occupancyPct}%</strong><br/>ADR: ${formatCurrency(k.adr, currency)} · RevPAR: ${formatCurrency(k.revpar, currency)}</div>
        <div class="box"><div class="label">Bookings &amp; Revenue</div>Collected Revenue: <strong>${formatCurrency(k.paidRevenue, currency)}</strong><br/>Bookings: ${k.totalBookings} · Cancellation Rate: ${k.cancellationRate}%</div>
      </div>
      <table>
        <thead><tr><th>Residence</th><th>Units</th><th>Bookings</th><th>Nights</th><th style="text-align:right">Booked</th><th style="text-align:right">Collected</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      `
    );
  };

  const k = data?.kpis;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Business Intelligence"
        title="Reports & Analytics"
        subtitle="Occupancy, ADR, RevPAR, cancellation metrics, residence performance, and guest demographics."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={`${INPUT_CLS} !w-auto py-2 text-xs`} />
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={`${INPUT_CLS} !w-auto py-2 text-xs`} />
            <button type="button" onClick={exportPerformanceCsv} className={BTN_SECONDARY}>
              <Download className="h-3.5 w-3.5" />
              <span>Export Excel / CSV</span>
            </button>
            <button type="button" onClick={printExecutiveReport} className={BTN_SECONDARY}>
              <Printer className="h-3.5 w-3.5" />
              <span>Print / PDF</span>
            </button>
          </div>
        }
      />

      {loading || !data ? (
        <LoadingState />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard accent label="Collected Revenue" value={formatCurrency(k.paidRevenue, currency)} sublabel={`${k.totalBookings} total booking(s)`} />
            <KpiCard label="Occupancy Rate" value={`${k.occupancyPct}%`} sublabel={`Checked In: ${k.checkedIn} · Out: ${k.checkedOut}`} />
            <KpiCard label="ADR / RevPAR" value={formatCurrency(k.adr, currency)} sublabel={`RevPAR: ${formatCurrency(k.revpar, currency)}`} />
            <KpiCard label="Cancellation Rate" value={`${k.cancellationRate}%`} sublabel={`${k.cancelled} cancelled · ${k.noShows} no-show`} />
          </div>

          <Card className="overflow-hidden">
            <div className="px-6 py-4 border-b border-[#0F1B1B]/15">
              <h2 className="font-serif text-xl text-[#0F1B1B]">Room Performance Breakdown</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#EFE9DA]/75 border-b border-[#0F1B1B]/15 text-[11px] uppercase tracking-[0.1em] text-[#525E5B]">
                  <tr>
                    <th className="px-4 py-3 text-start">Residence Type</th>
                    <th className="px-4 py-3 text-center">Units</th>
                    <th className="px-4 py-3 text-end">Bookings</th>
                    <th className="px-4 py-3 text-end">Nights Sold</th>
                    <th className="px-4 py-3 text-end">Booked Value</th>
                    <th className="px-4 py-3 text-end">Collected</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0F1B1B]/10">
                  {(data.roomPerformance || []).map((r: any) => (
                    <tr key={r.id}>
                      <td className="px-4 py-3 font-medium text-[#0F1B1B]">{r.name}</td>
                      <td className="px-4 py-3 text-center tabular-nums text-[#525E5B]">{r.units}</td>
                      <td className="px-4 py-3 text-end tabular-nums text-[#243633]">{r.bookings}</td>
                      <td className="px-4 py-3 text-end tabular-nums text-[#243633]">{r.nights_sold}</td>
                      <td dir="ltr" className="px-4 py-3 text-end tabular-nums text-[#243633]">{formatCurrency(r.gross_revenue, currency)}</td>
                      <td dir="ltr" className="px-4 py-3 text-end tabular-nums font-semibold text-[#8A6B38]">{formatCurrency(r.collected_revenue, currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6">
              <h2 className="font-serif text-xl text-[#0F1B1B] mb-4">Booking Channels</h2>
              <HorizontalBarList
                items={(data.sourceBreakdown || []).map((s: any) => ({
                  label: s.source,
                  value: Number(s.count),
                  sublabel: formatCurrency(s.value, currency),
                }))}
                formatValue={(v) => `${v} booking(s)`}
              />
            </Card>
            <Card className="p-6">
              <h2 className="font-serif text-xl text-[#0F1B1B] mb-4">
                Guest Statistics ({data.guestStats?.total_guests || 0} Total · {data.guestStats?.vip_guests || 0} VIP)
              </h2>
              <HorizontalBarList
                items={(data.nationalityBreakdown || []).map((n: any) => ({
                  label: n.nationality || 'Unspecified',
                  value: Number(n.count),
                }))}
                formatValue={(v) => `${v} guest(s)`}
              />
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
