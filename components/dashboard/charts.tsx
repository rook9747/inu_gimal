"use client";

import { useState } from "react";
import { CategoryDatum, CHART_COLORS, DashboardDataset } from "@/lib/dashboard-data";

const CARD_CLASS =
  "rounded-[12px] border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(15,41,66,0.05),0_4px_12px_rgba(15,41,66,0.03)]";

function TooltipBadge({ text }: { text: string }) {
  return (
    <div className="pointer-events-none absolute -top-9 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#0F2942] px-2.5 py-1 text-[12px] font-medium text-white shadow-lg tabular-nums">
      {text}
      <span className="absolute left-1/2 top-full -translate-x-1/2 border-4 border-transparent border-t-[#0F2942]" />
    </div>
  );
}

interface VerticalBarChartProps {
  title: string;
  subtitle?: string;
  data: CategoryDatum[];
  unit: string;
  defaultHoveredIndex?: number | null;
}

export function VerticalBarChart({
  title,
  subtitle,
  data,
  unit,
  defaultHoveredIndex = null,
}: VerticalBarChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(defaultHoveredIndex);
  const total = data.reduce((sum, d) => sum + d.value, 0) || 1;
  const maxVal = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className={CARD_CLASS}>
      <div className="mb-5 flex items-baseline justify-between">
        <h3 className="text-[16px] font-bold tracking-tight text-[#0B1C30]">
          {title}
        </h3>
        {subtitle && (
          <span className="text-[12px] font-medium text-[#64748B]">
            {subtitle}
          </span>
        )}
      </div>

      <div className="relative flex h-[200px] items-end justify-between gap-3 border-b border-[#E2E8F0] px-2 pt-8">
        {data.map((item, idx) => {
          const heightPct = Math.max((item.value / maxVal) * 100, 6);
          const pct = ((item.value / total) * 100).toFixed(1);
          const isHovered = hoveredIdx === idx;

          return (
            <div
              key={item.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(defaultHoveredIndex)}
              className="group relative flex h-full flex-1 cursor-pointer flex-col items-center justify-end"
            >
              {isHovered && (
                <TooltipBadge
                  text={`${item.label} · ${item.value.toLocaleString()}${unit} · ${pct}%`}
                />
              )}
              <span className="mb-1.5 text-[12px] font-medium text-[#475569] tabular-nums">
                {item.value.toLocaleString()}
              </span>
              <div className="flex h-[148px] w-full items-end justify-center">
                <div
                  style={{
                    height: `${heightPct}%`,
                    backgroundColor: item.color,
                    opacity: hoveredIdx !== null && !isHovered ? 0.65 : 1,
                  }}
                  className="w-full max-w-[44px] rounded-t-md transition-all duration-150"
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-2.5 flex justify-between gap-3 px-2">
        {data.map((item) => (
          <span
            key={item.label}
            className="flex-1 truncate text-center text-[12px] font-medium text-[#475569]"
          >
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}

interface DonutChartProps {
  title: string;
  centerLabel: string;
  data: CategoryDatum[];
  unit: string;
}

export function DonutChart({ title, centerLabel, data, unit }: DonutChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const total = data.reduce((sum, d) => sum + d.value, 0) || 1;
  const radius = 64;
  const circumference = 2 * Math.PI * radius;

  let cumulative = 0;
  const segments = data.map((item) => {
    const fraction = item.value / total;
    const dashArray = `${fraction * circumference} ${circumference}`;
    const dashOffset = -cumulative * circumference;
    cumulative += fraction;
    return { ...item, dashArray, dashOffset, pct: (fraction * 100).toFixed(1) };
  });

  const activeItem = hoveredIdx !== null ? segments[hoveredIdx] : null;

  return (
    <div className={CARD_CLASS}>
      <h3 className="mb-5 text-[16px] font-bold tracking-tight text-[#0B1C30]">
        {title}
      </h3>

      <div className="flex items-center justify-between gap-6">
        <div className="relative flex h-[176px] w-[176px] shrink-0 items-center justify-center">
          {activeItem && (
            <TooltipBadge
              text={`${activeItem.label} · ${activeItem.value.toLocaleString()}${unit} · ${activeItem.pct}%`}
            />
          )}
          <svg
            viewBox="0 0 176 176"
            className="h-full w-full -rotate-90"
            aria-label={title}
          >
            <circle
              cx="88"
              cy="88"
              r={radius}
              fill="none"
              stroke="#F1F5F9"
              strokeWidth="26"
            />
            {segments.map((seg, idx) => (
              <circle
                key={seg.label}
                cx="88"
                cy="88"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={hoveredIdx === idx ? 30 : 26}
                strokeDasharray={seg.dashArray}
                strokeDashoffset={seg.dashOffset}
                className="cursor-pointer transition-all duration-150"
                style={{
                  opacity: hoveredIdx !== null && hoveredIdx !== idx ? 0.55 : 1,
                }}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            ))}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[11px] font-medium text-[#64748B]">
              {centerLabel}
            </span>
            <span className="text-[22px] font-bold text-[#0F2942] tabular-nums">
              {total.toLocaleString()}
            </span>
          </div>
        </div>

        <ul className="flex-1 space-y-2.5">
          {segments.map((seg, idx) => (
            <li
              key={seg.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className={`flex cursor-pointer items-center justify-between rounded-md px-2 py-1 text-[13px] transition-colors ${
                hoveredIdx === idx ? "bg-[#F1F5F9]" : ""
              }`}
            >
              <span className="flex items-center gap-2 font-medium text-[#334155]">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: seg.color }}
                />
                {seg.label}
              </span>
              <span className="font-medium text-[#0B1C30] tabular-nums">
                {seg.value.toLocaleString()}
                {unit}{" "}
                <span className="text-[#64748B]">({seg.pct}%)</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function TopProfessorsChart({
  data,
}: {
  data: DashboardDataset["topProfessors"];
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const maxVal = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className={CARD_CLASS}>
      <h3 className="mb-4 text-[16px] font-bold tracking-tight text-[#0B1C30]">
        담당 교수별 강좌수 Top 8
      </h3>
      <div className="space-y-2.5">
        {data.map((prof, idx) => {
          const widthPct = Math.max((prof.count / maxVal) * 100, 10);
          const isHovered = hoveredIdx === idx;
          return (
            <div
              key={prof.name}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="relative flex cursor-pointer items-center gap-3"
            >
              {isHovered && (
                <TooltipBadge text={`${prof.name} · ${prof.count}개 강좌`} />
              )}
              <span className="w-[72px] shrink-0 truncate text-[12px] font-medium text-[#334155]">
                {prof.name}
              </span>
              <div className="h-5 flex-1 overflow-hidden rounded bg-[#F1F5F9]">
                <div
                  style={{
                    width: `${widthPct}%`,
                    backgroundColor: CHART_COLORS[idx % CHART_COLORS.length],
                    opacity: hoveredIdx !== null && !isHovered ? 0.65 : 1,
                  }}
                  className="h-full rounded transition-all duration-150"
                />
              </div>
              <span className="w-8 text-right text-[12px] font-medium text-[#0B1C30] tabular-nums">
                {prof.count}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function DayDistributionChart({
  data,
}: {
  data: DashboardDataset["coursesByDay"];
}) {
  const mapped: CategoryDatum[] = data.map((d, i) => ({
    label: d.day,
    value: d.count,
    color: CHART_COLORS[i % CHART_COLORS.length],
  }));
  return <VerticalBarChart title="요일별 수업 강좌 수" data={mapped} unit="개" />;
}

export function TimeSlotChart({
  data,
}: {
  data: DashboardDataset["coursesByTimeSlot"];
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const total = data.reduce((sum, d) => sum + d.count, 0) || 1;
  const maxVal = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className={CARD_CLASS}>
      <h3 className="mb-5 text-[16px] font-bold tracking-tight text-[#0B1C30]">
        수업 시간별 강좌 수
      </h3>

      <div className="relative flex h-[200px] items-end justify-between gap-4 border-b border-[#E2E8F0] px-2 pt-8">
        {data.map((item, idx) => {
          const heightPct = Math.max((item.count / maxVal) * 100, 8);
          const pct = ((item.count / total) * 100).toFixed(1);
          const isHovered = hoveredIdx === idx;
          return (
            <div
              key={item.slot}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="relative flex h-full flex-1 cursor-pointer flex-col items-center justify-end"
            >
              {isHovered && (
                <TooltipBadge
                  text={`${item.slot} (${item.range}) · ${item.count}개 · ${pct}%`}
                />
              )}
              <span className="mb-1.5 text-[12px] font-medium text-[#475569] tabular-nums">
                {item.count}
              </span>
              <div className="flex h-[148px] w-full items-end justify-center">
                <div
                  style={{
                    height: `${heightPct}%`,
                    backgroundColor: CHART_COLORS[idx % CHART_COLORS.length],
                    opacity: hoveredIdx !== null && !isHovered ? 0.65 : 1,
                  }}
                  className="w-full max-w-[48px] rounded-t-md transition-all duration-150"
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-2.5 flex justify-between gap-4 px-2">
        {data.map((item) => (
          <div key={item.slot} className="flex-1 text-center">
            <p className="text-[12px] font-medium text-[#334155]">{item.slot}</p>
            <p className="text-[11px] text-[#64748B] tabular-nums">{item.range}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
