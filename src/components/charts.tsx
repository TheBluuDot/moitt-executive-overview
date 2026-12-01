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

