import { useEffect, useState, useCallback } from 'react';
import {
  CalendarCheck,
  BedDouble,
  Sparkles,
  TrendingUp,
  ArrowDownToLine,
  ArrowUpFromLine,
  AlertTriangle,
  Activity,
  RefreshCw,
  Wallet,
  Percent,
} from 'lucide-react';
import { adminFetch, formatCurrency } from '../api';
import { AdminModuleKey } from '../i18n';
import {
  BTN_SECONDARY,
  Card,
  EmptyState,
  INPUT_CLS,
  KpiCard,
  LoadingState,
  PageHeader,
  StatusBadge,
} from '../components/AdminUI';
import { RevenueOccupancyChart } from '../components/Charts';

function offsetDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function DashboardModule({
  currency,
  onNavigate,
}: {
  currency: string;
  onNavigate: (mod: AdminModuleKey) => void;
}) {
  const [startDate, setStartDate] = useState(() => offsetDate(-29));
  const [endDate, setEndDate] = useState(() => offsetDate(0));
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminFetch(`/dashboard?startDate=${startDate}&endDate=${endDate}`);
      setData(res);
    } catch (err: any) {
      setError(err?.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    load();
  }, [load]);

  const k = data?.kpis;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Live Hotel Operations"
        title="Executive Overview"
        subtitle="Real-time performance metrics, occupancy, arrivals, and financial summaries."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={`${INPUT_CLS} !w-auto py-2 text-xs`}
              aria-label="Start date"
            />
            <span className="text-xs text-[#525E5B]">→</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className={`${INPUT_CLS} !w-auto py-2 text-xs`}
              aria-label="End date"
            />
            <button type="button" onClick={load} className={BTN_SECONDARY}>
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </button>
          </div>
        }
      />

      {error && (
        <div className="px-4 py-3 rounded-[4px] bg-rose-50 border border-rose-300 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading && !data ? (
        <LoadingState label="Loading hotel telemetry..." />
      ) : k ? (
        <>
          {/* Primary KPI Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              accent
              label="Total Revenue (Range)"
              value={formatCurrency(k.totalRevenue, currency)}
              sublabel={`Today: ${formatCurrency(k.revenueToday, currency)} · Month: ${formatCurrency(k.revenueMonth, currency)}`}
              icon={<Wallet className="h-4 w-4" />}
            />
            <KpiCard
              label="Occupancy Rate"
              value={`${k.occupancyRate}%`}
              sublabel={`${k.occupiedRooms} occupied / ${k.totalRooms} total units`}
              icon={<Percent className="h-4 w-4" />}
            />
            <KpiCard
              label="Reservations"
              value={k.totalReservations}
              sublabel={`${k.pendingReservations} pending confirmation`}
              icon={<CalendarCheck className="h-4 w-4" />}
            />
            <KpiCard
              label="ADR / RevPAR"
              value={formatCurrency(k.adr, currency)}
              sublabel={`RevPAR: ${formatCurrency(k.revpar, currency)} · Week: ${formatCurrency(k.revenueWeek, currency)}`}
              icon={<TrendingUp className="h-4 w-4" />}
            />
          </div>

          {/* Operational Status Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <button
              type="button"
              onClick={() => onNavigate('frontdesk')}
              className="text-start bg-[#EFE9DA]/75 border border-[#0F1B1B]/15 hover:border-[#0F1B1B]/45 rounded-lg p-4 transition-colors"
            >
              <div className="flex items-center justify-between text-xs text-[#525E5B]">
                <span>Arrivals Today</span>
                <ArrowDownToLine className="h-3.5 w-3.5 text-[#8A6B38]" />
              </div>
              <p className="mt-2 font-serif text-2xl text-[#0F1B1B] tabular-nums">{k.arrivalsToday}</p>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('frontdesk')}
              className="text-start bg-[#EFE9DA]/75 border border-[#0F1B1B]/15 hover:border-[#0F1B1B]/45 rounded-lg p-4 transition-colors"
            >
              <div className="flex items-center justify-between text-xs text-[#525E5B]">
                <span>Departures Today</span>
                <ArrowUpFromLine className="h-3.5 w-3.5 text-[#8A6B38]" />
              </div>
              <p className="mt-2 font-serif text-2xl text-[#0F1B1B] tabular-nums">{k.departuresToday}</p>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('rooms')}
              className="text-start bg-[#EFE9DA]/75 border border-[#0F1B1B]/15 hover:border-emerald-400/45 rounded-lg p-4 transition-colors"
            >
              <div className="flex items-center justify-between text-xs text-[#525E5B]">
                <span>Available Rooms</span>
                <BedDouble className="h-3.5 w-3.5 text-emerald-700" />
              </div>
              <p className="mt-2 font-serif text-2xl text-emerald-800 tabular-nums">{k.availableRooms}</p>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('rooms')}
              className="text-start bg-[#EFE9DA]/75 border border-[#0F1B1B]/15 hover:border-[#0F1B1B]/45 rounded-lg p-4 transition-colors"
            >
              <div className="flex items-center justify-between text-xs text-[#525E5B]">
                <span>Occupied Rooms</span>
                <BedDouble className="h-3.5 w-3.5 text-[#8A6B38]" />
              </div>
              <p className="mt-2 font-serif text-2xl text-[#8A6B38] tabular-nums">{k.occupiedRooms}</p>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('housekeeping')}
              className="text-start bg-[#EFE9DA]/75 border border-[#0F1B1B]/15 hover:border-sky-400/45 rounded-lg p-4 transition-colors col-span-2 sm:col-span-1"
            >
              <div className="flex items-center justify-between text-xs text-[#525E5B]">
                <span>Needs Cleaning</span>
                <Sparkles className="h-3.5 w-3.5 text-sky-700" />
              </div>
              <p className="mt-2 font-serif text-2xl text-sky-800 tabular-nums">{k.cleaningRooms}</p>
            </button>
          </div>

          {/* Chart + Alerts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Card className="lg:col-span-8 p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#8A6B38]">
                    Performance Trend
                  </p>
                  <h2 className="font-serif text-xl text-[#0F1B1B]">
                    Revenue &amp; Occupancy
                  </h2>
                </div>
                <span className="text-xs text-[#525E5B] tabular-nums">
                  {startDate} → {endDate}
                </span>
              </div>
              <RevenueOccupancyChart data={data.series || []} currency={currency} />
            </Card>

            <Card className="lg:col-span-4 p-6 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-[#8A6B38]" />
                  <h2 className="font-serif text-lg text-[#0F1B1B]">Alerts &amp; Tasks</h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('notifications')}
                  className="text-xs text-[#8A6B38] hover:underline"
                >
                  View all
                </button>
              </div>
              <div className="space-y-2.5 flex-1">
                {k.pendingPaymentsCount > 0 && (
                  <button
                    type="button"
                    onClick={() => onNavigate('finance')}
                    className="w-full text-start p-3 rounded-[4px] bg-amber-500/10 border border-amber-300 text-xs text-amber-800 hover:bg-amber-500/15"
                  >
                    <p className="font-semibold">{k.pendingPaymentsCount} active stay(s) with balance due</p>
                    <p className="text-amber-800/75 mt-0.5">Review unsettled folios in Finance</p>
                  </button>
                )}
                {(data.unreadAlerts || []).slice(0, 3).map((a: any) => (
                  <div
                    key={a.id}
                    className="p-3 rounded-[4px] bg-[#EFE9DA]/75 border border-[#0F1B1B]/15 text-xs"
                  >
                    <p className="font-medium text-[#0F1B1B]">{a.title}</p>
                    <p className="text-[#525E5B] mt-0.5 line-clamp-2">{a.message}</p>
                  </div>
                ))}
                {(data.pendingTasks || []).slice(0, 3).map((t: any) => (
                  <div
                    key={`hk-${t.id}`}
                    className="p-3 rounded-[4px] bg-[#EFE9DA]/75 border border-[#0F1B1B]/15 text-xs flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-medium text-[#0F1B1B]">
                        Room {t.room_number} · {t.task_type}
                      </p>
                      <p className="text-[#525E5B] mt-0.5">{t.assigned_name || 'Unassigned'}</p>
                    </div>
                    <StatusBadge label={t.priority} />
                  </div>
                ))}
                {k.pendingPaymentsCount === 0 &&
                  (data.unreadAlerts || []).length === 0 &&
                  (data.pendingTasks || []).length === 0 && (
                    <p className="text-xs text-[#525E5B] py-8 text-center">
                      All operations clear. No pending alerts or overdue tasks.
                    </p>
                  )}
              </div>
            </Card>
          </div>

          {/* Recent Reservations + Upcoming Check-Ins + Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Card className="lg:col-span-7 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-serif text-xl text-[#0F1B1B]">Recent Reservations</h2>
                <button
                  type="button"
                  onClick={() => onNavigate('reservations')}
                  className="text-xs text-[#8A6B38] hover:underline"
                >
                  Manage all
                </button>
              </div>
              {(data.recentReservations || []).length === 0 ? (
                <EmptyState
                  title="No reservations yet"
                  description="New bookings from the public website or staff desk will appear here immediately."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[#0F1B1B]/15 text-[11px] uppercase tracking-[0.1em] text-[#525E5B]">
                        <th className="py-2.5 text-start">Ref / Guest</th>
                        <th className="py-2.5 text-start">Residence</th>
                        <th className="py-2.5 text-start">Dates</th>
                        <th className="py-2.5 text-end">Total</th>
                        <th className="py-2.5 text-end">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#0F1B1B]/10">
                      {data.recentReservations.map((r: any) => (
                        <tr key={r.id} className="hover:bg-[#EFE9DA]/80">
                          <td className="py-3 pe-3">
                            <p className="font-medium text-[#0F1B1B]">{r.guest_name}</p>
                            <p className="text-xs font-mono text-[#8A6B38]">{r.reference}</p>
                          </td>
                          <td className="py-3 pe-3 text-xs text-[#243633]">
                            {r.room_type_name}
                            {r.room_number && <span className="text-[#8A6B38]"> · #{r.room_number}</span>}
                          </td>
                          <td dir="ltr" className="py-3 pe-3 text-xs text-[#525E5B] tabular-nums">
                            {r.check_in} → {r.check_out}
                          </td>
                          <td dir="ltr" className="py-3 pe-3 text-end text-xs font-medium text-[#0F1B1B] tabular-nums">
                            {formatCurrency(r.total_amount, currency)}
                          </td>
                          <td className="py-3 text-end">
                            <StatusBadge label={r.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>

            <div className="lg:col-span-5 space-y-6">
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-serif text-lg text-[#0F1B1B]">Upcoming Check-Ins</h2>
                  <button
                    type="button"
                    onClick={() => onNavigate('frontdesk')}
                    className="text-xs text-[#8A6B38] hover:underline"
                  >
                    Front Desk
                  </button>
                </div>
                {(data.upcomingCheckIns || []).length === 0 ? (
                  <p className="text-xs text-[#525E5B] py-6 text-center">No upcoming arrivals scheduled.</p>
                ) : (
                  <div className="space-y-2.5">
                    {data.upcomingCheckIns.map((c: any) => (
                      <div
                        key={c.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-[4px] bg-[#EFE9DA]/75 border border-[#0F1B1B]/12"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#0F1B1B] truncate">{c.guest_name}</p>
                          <p className="text-xs text-[#525E5B] truncate">
                            {c.room_type_name} {c.room_number ? `· Room ${c.room_number}` : '· Unassigned'}
                          </p>
                        </div>
                        <div className="text-end shrink-0">
                          <p dir="ltr" className="text-xs text-[#8A6B38] tabular-nums">{c.check_in}</p>
                          <StatusBadge label={c.status} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-[#8A6B38]" />
                    <h2 className="font-serif text-lg text-[#0F1B1B]">Recent Activity</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('logs')}
                    className="text-xs text-[#8A6B38] hover:underline"
                  >
                    Audit Log
                  </button>
                </div>
                <div className="space-y-2.5 max-h-56 overflow-y-auto">
                  {(data.recentActivities || []).map((a: any) => (
                    <div key={a.id} className="text-xs border-b border-[#0F1B1B]/12 pb-2 last:border-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-[#243633]">{a.user_name}</span>
                        <span className="text-[10px] text-[#525E5B] tabular-nums">
                          {String(a.created_at).slice(0, 16)}
                        </span>
                      </div>
                      <p className="text-[#525E5B] mt-0.5">
                        <span className="text-[#8A6B38] font-mono text-[10px] me-1.5">{a.action}</span>
                        {a.details}
                      </p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
