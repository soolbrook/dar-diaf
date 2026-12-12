import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalIcon } from 'lucide-react';
import { adminFetch, formatCurrency } from '../api';
import { BTN_SECONDARY, Card, LoadingState, PageHeader, StatusBadge } from '../components/AdminUI';

function addDays(dateStr: string, delta: number): string {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

export function CalendarModule({ currency }: { currency: string }) {
  const [startDate, setStartDate] = useState(() => addDays(new Date().toISOString().slice(0, 10), -2));
  const daysCount = 14;
  const endDate = useMemo(() => addDays(startDate, daysCount - 1), [startDate]);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedRes, setSelectedRes] = useState<any>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch(`/reservations/calendar?startDate=${startDate}&endDate=${endDate}`);
      setData(res);
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    load();
  }, [load]);

  const dates = useMemo(
    () => Array.from({ length: daysCount }, (_, i) => addDays(startDate, i)),
    [startDate]
  );

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Availability Timeline"
        title="Visual Room Calendar"
        subtitle="Real-time 14-day room allocation timeline across all floors and residences."
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStartDate(addDays(startDate, -7))}
              className={BTN_SECONDARY}
            >
              <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
              <span>-7d</span>
            </button>
            <button
              type="button"
              onClick={() => setStartDate(addDays(today, -2))}
              className={BTN_SECONDARY}
            >
              <CalIcon className="h-3.5 w-3.5" />
              <span>Today</span>
            </button>
            <button
              type="button"
              onClick={() => setStartDate(addDays(startDate, 7))}
              className={BTN_SECONDARY}
            >
              <span>+7d</span>
              <ChevronRight className="h-4 w-4 rtl:rotate-180" />
            </button>
          </div>
        }
      />

      <Card className="overflow-hidden">
        {loading || !data ? (
          <LoadingState label="Building room timeline..." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs min-w-[960px]">
              <thead>
                <tr className="bg-[#EFE9DA]/75 border-b border-[#0F1B1B]/15">
                  <th className="sticky start-0 z-10 bg-[#EFE9DA]/75 px-4 py-3 text-start font-semibold text-[#8A6B38] w-52 border-e border-[#0F1B1B]/15">
                    Room / Residence
                  </th>
                  {dates.map((d) => {
                    const dt = new Date(`${d}T00:00:00Z`);
                    const dow = dt.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
                    const isToday = d === today;
                    const isWknd = dt.getUTCDay() === 5 || dt.getUTCDay() === 6;
                    return (
                      <th
                        key={d}
                        className={`px-1.5 py-2.5 text-center font-medium border-e border-[#0F1B1B]/12 ${
                          isToday
                            ? 'bg-[#0F1B1B]/10 text-[#0F1B1B]'
                            : isWknd
                            ? 'bg-[#EFE9DA]/60 text-[#243633]'
                            : 'text-[#525E5B]'
                        }`}
                      >
                        <div className="text-[10px] uppercase">{dow}</div>
                        <div dir="ltr" className="tabular-nums font-semibold mt-0.5">
                          {d.slice(5)}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0F1B1B]/10">
                {(data.rooms || []).map((room: any) => {
                  const roomReservations = (data.reservations || []).filter(
                    (res: any) => res.room_id === room.id
                  );
                  return (
                    <tr key={room.id} className="hover:bg-[#EFE9DA]/80">
                      <td className="sticky start-0 z-10 bg-[#EFE9DA]/75 px-4 py-2.5 border-e border-[#0F1B1B]/15">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#0F1B1B]">Room {room.room_number}</span>
                          <StatusBadge label={room.status} />
                        </div>
                        <p className="text-[11px] text-[#525E5B] truncate mt-0.5">{room.room_type_name}</p>
                      </td>
                      {dates.map((d) => {
                        const booking = roomReservations.find(
                          (res: any) => d >= res.check_in && d < res.check_out
                        );
                        const isBlocked =
                          room.is_blocked ||
                          room.status === 'Out of Service' ||
                          (data.blocks || []).some(
                            (b: any) =>
                              (!b.room_type_id || b.room_type_id === room.room_type_id) &&
                              d >= b.start_date &&
                              d <= b.end_date
                          );

                        if (booking) {
                          const isStart = booking.check_in === d;
                          const color =
                            booking.status === 'Checked In'
                              ? 'bg-[#D2B484]/30 border-[#D2B484]/60 text-[#0F1B1B]'
                              : booking.status === 'Confirmed'
                              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-100'
                              : 'bg-amber-500/20 border-amber-400/50 text-amber-100';
                          return (
                            <td key={d} className="p-0.5 border-e border-[#0F1B1B]/12">
                              <button
                                type="button"
                                onClick={() => setSelectedRes(booking)}
                                title={`${booking.guest_name} (${booking.reference}) · ${booking.status}`}
                                className={`w-full h-9 px-1.5 rounded-[3px] border text-[10px] font-medium truncate text-start transition-opacity hover:opacity-90 ${color}`}
                              >
                                {isStart ? booking.guest_name : '•'}
                              </button>
                            </td>
                          );
                        }

                        return (
                          <td
                            key={d}
                            className={`p-1 border-e border-[#0F1B1B]/12 text-center ${
                              isBlocked ? 'bg-rose-50 text-rose-700/70' : ''
                            }`}
                          >
                            {isBlocked ? '×' : ''}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {selectedRes && (
        <Card className="p-5 flex flex-wrap items-center justify-between gap-4 border-[#9A7640]/45">
          <div>
            <p className="text-xs font-mono text-[#8A6B38]">{selectedRes.reference}</p>
            <p className="font-serif text-xl text-[#0F1B1B] mt-0.5">{selectedRes.guest_name}</p>
            <p className="text-xs text-[#525E5B] mt-0.5">
              {selectedRes.room_type_name} · {selectedRes.check_in} → {selectedRes.check_out}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-end tabular-nums">
              <p className="text-sm font-semibold text-[#8A6B38]">
                {formatCurrency(selectedRes.total_amount, currency)}
              </p>
              <p className="text-xs text-[#525E5B]">
                Paid: {formatCurrency(selectedRes.paid_amount, currency)}
              </p>
            </div>
            <StatusBadge label={selectedRes.status} />
            <StatusBadge label={selectedRes.payment_status} />
          </div>
        </Card>
      )}
    </div>
  );
}
