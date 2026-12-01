import { useId } from "react"
import { cn } from "@/lib/utils"
import { useMeasure } from "@/lib/use-measure"

/* ------------------------------------------------------------------
   Charts drawn to measure. Axis, gridline and label rules are fixed:
   gridlines are 1px hairlines, labels are 9.5px mono, and no chart
   carries a legend — the adjacent text explains the encoding.
   ------------------------------------------------------------------ */

export function CumulativeFiscal({
  data,
  height = 168,
  className,
}: {
  data: { name: string; plan: number; release: number; spend: number }[]
  height?: number
  className?: string
}) {
  const { ref, width } = useMeasure<HTMLDivElement>()
  const uid = useId().replace(/[:]/g, "")
  const pad = { t: 10, r: 34, b: 18, l: 0 }
  const w = Math.max(0, width - pad.l - pad.r)
  const h = height - pad.t - pad.b
  const max = Math.ceil(Math.max(...data.map((d) => Math.max(d.plan, d.release))) / 10) * 10 || 10
  const x = (i: number) => pad.l + (i / (data.length - 1)) * w
  const y = (v: number) => pad.t + h - (v / max) * h
  const line = (key: "plan" | "release" | "spend") =>
    data.map((d, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)} ${y(d[key]).toFixed(1)}`).join(" ")
  const area = `${line("release")} L${x(data.length - 1)} ${pad.t + h} L${x(0)} ${pad.t + h} Z`
  const ticks = [0, max / 2, max]
  const last = data[data.length - 1]
  const gap = last.plan - last.release

  return (
    <div ref={ref} className={cn("w-full", className)}>
      {width > 0 ? (
        <svg width={width} height={height} role="img" aria-label="Cumulative release and expenditure against a straight-line plan">
          <defs>
            <linearGradient id={`rel-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--fin-release)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--fin-release)" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {ticks.map((t) => (
            <g key={t}>
              <line
                x1={pad.l}
                x2={pad.l + w}
                y1={y(t)}
                y2={y(t)}
                stroke="var(--grid-line)"
                strokeWidth="1"
                shapeRendering="crispEdges"
              />
              <text x={pad.l + w + 6} y={y(t) + 3} fontSize="9" fill="var(--ink-3)" fontFamily="var(--font-mono)">
                {t}
              </text>
            </g>
          ))}
          <path d={area} fill={`url(#rel-${uid})`} />
          <path d={line("plan")} fill="none" stroke="var(--ink-3)" strokeWidth="1" strokeDasharray="3 3" opacity="0.9" />
          <path d={line("release")} fill="none" stroke="var(--fin-release)" strokeWidth="1.75" strokeLinejoin="round" />
          <path d={line("spend")} fill="none" stroke="var(--fin-spend)" strokeWidth="1.75" strokeLinejoin="round" />
          {data.map((d, i) => (
            <g key={d.name}>
              <circle cx={x(i)} cy={y(d.release)} r="2.4" fill="var(--surface)" stroke="var(--fin-release)" strokeWidth="1.6" />
              <circle cx={x(i)} cy={y(d.spend)} r="2.4" fill="var(--surface)" stroke="var(--fin-spend)" strokeWidth="1.6" />
              <text x={x(i)} y={height - 4} fontSize="9" textAnchor="middle" fill="var(--ink-3)" fontFamily="var(--font-mono)">
                {d.name}
              </text>
            </g>
          ))}
          {/* plan gap bracket at the final quarter */}
          <line
            x1={x(data.length - 1)}
            x2={x(data.length - 1)}
            y1={y(last.release)}
            y2={y(last.plan)}
            stroke="var(--risk-3)"
            strokeWidth="1.25"
            strokeDasharray="2 2"
          />
          <circle cx={x(data.length - 1)} cy={y(last.plan)} r="2.4" fill="var(--risk-3)" />
        </svg>
      ) : (
        <div style={{ height }} />
      )}
      <div className="mt-1 flex items-center justify-between gap-2 text-[9.5px] text-[var(--ink-3)]">
        <span className="flex items-center gap-2.5 font-mono">
          <span className="flex items-center gap-1">
            <i className="h-[2px] w-3 rounded-full bg-[var(--fin-release)]" /> Release
          </span>
          <span className="flex items-center gap-1">
            <i className="h-[2px] w-3 rounded-full bg-[var(--fin-spend)]" /> Spend
          </span>
          <span className="flex items-center gap-1">
            <i className="h-[0px] w-3 border-t border-dashed border-[var(--ink-3)]" /> Plan
          </span>
        </span>
        <span className="font-mono tabular-nums">
          <span className={gap > 0 ? "text-[var(--risk-3)]" : "text-[var(--positive)]"}>
            {gap > 0 ? "−" : "+"}Rs {Math.abs(gap).toFixed(1)}bn
          </span>{" "}
          vs plan
        </span>
      </div>
    </div>
  )
}

/** Shared-scale money bars: same baseline so lengths are directly comparable. */
export function MoneyBars({
  rows,
  max,
  height = 9,
}: {
  rows: { label: string; value: number; color: string; note?: string }[]
  max: number
  height?: number
}) {
  return (
    <div className="flex flex-col gap-2">
      {rows.map((r) => (
        <div key={r.label}>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[10.5px] text-[var(--ink-2)]">{r.label}</span>
            <span className="font-mono text-[10.5px] font-medium tabular-nums" style={{ color: r.color }}>
              {r.note}
            </span>
          </div>
          <div
            className="mt-[3px] w-full overflow-hidden rounded-[2px] bg-[var(--surface-2)]"
            style={{ height }}
            role="presentation"
          >
            <div
              className="h-full rounded-[2px] transition-[width] duration-700"
              style={{ width: `${(r.value / max) * 100}%`, background: r.color }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

/** Single stacked composition bar with true shares. */
export function StackedShare({
  parts,
  height = 10,
  className,
}: {
  parts: { label: string; value: number; color: string }[]
  height?: number
  className?: string
}) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1
  return (
    <div className={cn("flex w-full overflow-hidden rounded-[3px]", className)} style={{ height }} role="img" aria-label="Budget composition">
      {parts.map((p, i) => (
        <div
          key={p.label}
          className="h-full transition-[width] duration-700"
          style={{
            width: `${(p.value / total) * 100}%`,
            background: p.color,
            borderLeft: i === 0 ? undefined : "1px solid var(--surface)",
          }}
          title={`${p.label} · ${((p.value / total) * 100).toFixed(1)}%`}
        />
      ))}
    </div>
  )
}

/** Dual meter: physical completion against financial completion. */
export function DualProgress({
  physical,
  financial,
  compact = false,
  className,
}: {
  physical: number
  financial: number
  compact?: boolean
  className?: string
}) {
  const gap = physical - financial
  return (
    <div className={cn("w-full", className)}>
      <div className="flex items-center justify-between gap-1 font-mono text-[10px] leading-none tabular-nums">
        <span className="text-[var(--fin-spend)]">{physical}%</span>
        <span className="text-[9px] text-[var(--ink-3)]">
          {gap === 0 ? "parity" : gap > 0 ? `+${gap}` : `${gap}`}
        </span>
        <span className="text-[var(--decision)]">{financial}%</span>
      </div>
      <div className="relative mt-1 flex flex-col gap-[2px]">
        <div className="h-[3px] w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
          <div className="h-full rounded-full bg-[var(--fin-spend)]" style={{ width: `${physical}%` }} />
        </div>
        <div className="h-[3px] w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
          <div className="h-full rounded-full bg-[var(--decision)]" style={{ width: `${financial}%` }} />
        </div>
      </div>
      {compact ? null : (
        <div className="mt-1 flex justify-between text-[8.5px] tracking-[0.04em] text-[var(--ink-3)] uppercase">
          <span>Physical</span>
          <span>Financial</span>
        </div>
      )}
    </div>
  )
}

/** Horizontal age ramp: older = hotter. Used for overdue registers. */
export function AgeRamp({ days, max, className }: { days: number; max: number; className?: string }) {
  const t = Math.min(1, days / max)
  const color = `color-mix(in oklch, var(--risk-4) ${(t * 100).toFixed(0)}%, var(--risk-1))`
  return (
    <div className={cn("h-[5px] w-full overflow-hidden rounded-[1px] bg-[var(--surface-2)]", className)}>
      <div className="h-full rounded-[1px]" style={{ width: `${Math.max(6, t * 100)}%`, background: color }} />
    </div>
  )
}

/** Timeline of the day with a "now" marker. Times are real minutes. */
export function DayTimeline({
  events,
  nowMinutes,
  nextId,
}: {
  events: { id: string; startTime: string; endTime: string; title: string; category: string; status: string; location: string }[]
  nowMinutes: number
  nextId?: string
}) {
  const toMin = (t: string) => {
    const [h, m] = t.split(":").map(Number)
    return h * 60 + m
  }
  const dayStart = 8 * 60
  const dayEnd = 17 * 60
  const span = dayEnd - dayStart
  const top = (m: number) => ((m - dayStart) / span) * 100
  return (
    <div className="relative flex-1">
      <div className="absolute inset-0">
        {[8, 10, 12, 14, 16].map((hour) => (
          <div key={hour} className="absolute right-0 left-0" style={{ top: `${top(hour * 60)}%` }}>
            <div className="h-px w-full bg-[var(--grid-line)]" />
            <span className="absolute -top-[7px] -left-0.5 bg-[var(--surface)] pr-1 font-mono text-[8.5px] text-[var(--ink-3)]">
              {String(hour).padStart(2, "0")}
            </span>
          </div>
        ))}
      </div>
      <div className="absolute inset-y-0 right-0 left-[22px]">
        {events.map((e) => {
          const s = toMin(e.startTime)
          const en = toMin(e.endTime)
          const isNext = e.id === nextId
          const h = Math.max(11, ((en - s) / span) * 100)
          return (
            <div
              key={e.id}
              className={cn(
                "absolute right-0 left-0 overflow-hidden rounded-[3px] border-l-2 px-1.5 py-[3px] transition-colors",
                isNext ? "ring-1 ring-[var(--decision)]/50" : "",
              )}
              style={{
                top: `${top(s)}%`,
                height: `${h}%`,
                background: isNext ? "color-mix(in oklch, var(--decision) 12%, var(--surface))" : "var(--surface-2)",
                borderLeftColor: isNext ? "var(--decision)" : "var(--line-strong)",
              }}
              title={`${e.startTime}–${e.endTime} · ${e.title}`}
            >
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono text-[9px] leading-none text-[var(--ink-3)] tabular-nums">{e.startTime}</span>
                {isNext ? (
                  <span className="text-[8px] leading-none font-semibold tracking-[0.06em] text-[var(--decision)] uppercase">next</span>
                ) : null}
              </div>
              <div className="mt-[2px] truncate text-[10.5px] leading-tight font-medium text-[var(--ink)]">{e.title}</div>
            </div>
          )
        })}
        {nowMinutes >= dayStart && nowMinutes <= dayEnd ? (
          <div className="absolute right-0 left-0 z-10 flex items-center" style={{ top: `${top(nowMinutes)}%` }}>
            <span className="-ml-[3px] size-[5px] rounded-full bg-[var(--risk-4)]" />
            <div className="h-px flex-1 bg-[var(--risk-4)]/70" />
            <span className="ml-1 font-mono text-[8px] font-semibold text-[var(--risk-4)]">09:12</span>
          </div>
        ) : null}
      </div>
    </div>
  )
}
