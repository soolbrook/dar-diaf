import { useState } from 'react';
import { formatCurrency } from '../api';
import { useLanguage } from '../../i18n/LanguageContext';
import { translateAdminText } from '../adminDictionary';

export function RevenueOccupancyChart({
  data,
  currency,
}: {
  data: { date: string; revenue: number; occupancy: number; bookings: number }[];
  currency: string;
}) {
  const { language } = useLanguage();
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="h-56 flex items-center justify-center text-sm text-[#525E5B]">
        {translateAdminText('No timeline data in selected range', language)}
      </div>
    );
  }

  const maxRev = Math.max(1000, ...data.map((d) => d.revenue));
  const width = 640;
  const height = 220;
  const padX = 36;
  const padY = 24;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;
  const barW = Math.max(10, Math.min(28, plotW / data.length - 8));

  const occPoints = data
    .map((d, i) => {
      const x = padX + (data.length === 1 ? plotW / 2 : (i / (data.length - 1)) * plotW);
      const y = padY + plotH - (Math.min(100, d.occupancy) / 100) * plotH;
      return `${x},${y}`;
    })
    .join(' ');

  const hovered = hoverIdx !== null ? data[hoverIdx] : null;

  return (
    <div className="relative">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs text-[#525E5B]">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#B89456]" />
            Revenue ({currency})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 bg-[#0F1B1B]" />
            Occupancy %
          </span>
        </div>
        {hovered && (
          <div className="text-xs text-[#F7F3E9] bg-[#0F1B1B] border border-[#D2B484]/40 px-3 py-1 rounded tabular-nums">
            <span className="text-[#D2B484] me-2">{hovered.date}</span>
            <span>{formatCurrency(hovered.revenue, currency)}</span>
            <span className="mx-2 text-white/30">·</span>
            <span className="text-emerald-300">{hovered.occupancy}% occ.</span>
          </div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-56 overflow-visible select-none"
      >
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = padY + plotH * (1 - ratio);
          return (
            <g key={ratio}>
              <line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="rgba(15,27,27,0.1)"
                strokeDasharray="3 3"
              />
              <text
                x={padX - 6}
                y={y + 3}
                textAnchor="end"
                className="fill-[#525E5B] text-[9px]"
              >
                {Math.round(ratio * 100)}%
              </text>
            </g>
          );
        })}

        {data.map((d, i) => {
          const cx = padX + (data.length === 1 ? plotW / 2 : (i / (data.length - 1)) * plotW);
          const bh = Math.max(2, (d.revenue / maxRev) * plotH);
          const by = padY + plotH - bh;
          const active = hoverIdx === i;
          return (
            <g
              key={d.date}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              className="cursor-pointer"
            >
              <rect
                x={cx - barW / 2}
                y={by}
                width={barW}
                height={bh}
                rx={3}
                fill={active ? '#0F1B1B' : 'rgba(184, 148, 86, 0.55)'}
              />
              {(i % Math.max(1, Math.ceil(data.length / 7)) === 0 || i === data.length - 1) && (
                <text
                  x={cx}
                  y={height - 4}
                  textAnchor="middle"
                  className="fill-[#525E5B] text-[9px]"
                >
                  {d.date.slice(5)}
                </text>
              )}
            </g>
          );
        })}

        {data.length > 1 && (
          <polyline
            fill="none"
            stroke="#0F1B1B"
            strokeWidth={2}
            points={occPoints}
          />
        )}

        {data.map((d, i) => {
          const cx = padX + (data.length === 1 ? plotW / 2 : (i / (data.length - 1)) * plotW);
          const cy = padY + plotH - (Math.min(100, d.occupancy) / 100) * plotH;
          return (
            <circle
              key={`pt-${d.date}`}
              cx={cx}
              cy={cy}
              r={hoverIdx === i ? 4.5 : 3}
              fill="#0F1B1B"
              stroke="#F7F3E9"
              strokeWidth={1.5}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
            />
          );
        })}
      </svg>
    </div>
  );
}

export function HorizontalBarList({
  items,
  formatValue,
}: {
  items: { label: string; value: number; sublabel?: string }[];
  formatValue: (v: number) => string;
}) {
  const maxVal = Math.max(1, ...items.map((i) => i.value));
  if (items.length === 0) {
    return <p className="text-sm text-[#525E5B] py-6 text-center">No data available</p>;
  }
  return (
    <div className="space-y-3.5">
      {items.map((item) => {
        const pct = Math.min(100, Math.round((item.value / maxVal) * 100));
        return (
          <div key={item.label}>
            <div className="flex items-center justify-between gap-2 text-xs mb-1">
              <span className="text-[#0F1B1B] truncate font-medium">{item.label}</span>
              <span dir="ltr" className="text-[#8A6B38] tabular-nums shrink-0 font-semibold">
                {formatValue(item.value)}
                {item.sublabel ? ` · ${item.sublabel}` : ''}
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#EFE9DA] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0F1B1B] to-[#2C4B48]"
                style={{ width: `${Math.max(item.value > 0 ? 4 : 0, pct)}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
