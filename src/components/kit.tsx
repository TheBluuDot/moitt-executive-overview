import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------
   Shared primitives. Charts are hand-drawn SVG: no library overhead,
   exact control over label placement so nothing is wasted.
   ------------------------------------------------------------------ */

export function Panel({ className, children, ...rest }: React.ComponentProps<"section">) {
  return (
    <section
      className={cn(
        "flex min-w-0 flex-col rounded-xl border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow-panel)]",
        className,
      )}
      {...rest}
    >
      {children}
    </section>
  )
}

export function PanelHead({
  title,
  sub,
  right,
  className,
}: {
  title: React.ReactNode
  sub?: React.ReactNode
  right?: React.ReactNode
  className?: string
}) {
  return (
    <header
      className={cn(
        "flex shrink-0 items-start justify-between gap-3 border-b border-[var(--line)] px-3 py-2.5",
        className,
      )}
    >
      <div className="min-w-0">
        <h2 className="flex items-center gap-1.5 text-[12.5px] leading-none font-semibold tracking-[-0.006em] text-[var(--ink)]">
          {title}
        </h2>
        {sub ? <p className="mt-1 text-[11px] leading-tight text-[var(--ink-3)]">{sub}</p> : null}
      </div>
      {right ? <div className="flex shrink-0 items-center gap-1.5">{right}</div> : null}
    </header>
  )
}

export function Micro({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "text-[9.5px] leading-none font-semibold tracking-[0.075em] text-[var(--ink-3)] uppercase",
        className,
      )}
    >
      {children}
    </span>
  )
}

/** Severity pill with a fixed 4-step ramp — colour always means "how bad". */
export function RiskBadge({ level, children, className }: { level: 1 | 2 | 3 | 4; children: React.ReactNode; className?: string }) {
  const v = {
    1: { fg: "var(--risk-1)", bg: "color-mix(in oklch, var(--risk-1) 12%, transparent)", bd: "color-mix(in oklch, var(--risk-1) 30%, transparent)" },
    2: { fg: "var(--risk-2)", bg: "color-mix(in oklch, var(--risk-2) 13%, transparent)", bd: "color-mix(in oklch, var(--risk-2) 32%, transparent)" },
    3: { fg: "var(--risk-3)", bg: "color-mix(in oklch, var(--risk-3) 14%, transparent)", bd: "color-mix(in oklch, var(--risk-3) 34%, transparent)" },
    4: { fg: "var(--risk-4)", bg: "color-mix(in oklch, var(--risk-4) 16%, transparent)", bd: "color-mix(in oklch, var(--risk-4) 38%, transparent)" },
  }[level]
  return (
    <span
      className={cn(
        "inline-flex h-[17px] shrink-0 items-center gap-1 rounded-[4px] border px-1.5 font-mono text-[10px] leading-none font-semibold tracking-[0.01em] whitespace-nowrap",
        className,
      )}
      style={{ color: v.fg, background: v.bg, borderColor: v.bd }}
    >
      {children}
    </span>
  )
}

export function Tag({
  children,
  color = "neutral",
  className,
  icon,
}: {
  children: React.ReactNode
  color?: "neutral" | "decision" | "external" | "policy" | "finance" | "positive" | "risk"
  className?: string
  icon?: React.ReactNode
}) {
  const map = {
    neutral: "var(--ink-3)",
    decision: "var(--decision)",
    external: "var(--external)",
    policy: "var(--policy)",
    finance: "var(--fin-release)",
    positive: "var(--positive)",
    risk: "var(--risk-3)",
  }
  const c = map[color]
  return (
    <span
      className={cn(
        "inline-flex h-[16px] shrink-0 items-center gap-1 rounded-[3px] px-1 text-[9.5px] leading-none font-semibold tracking-[0.055em] uppercase whitespace-nowrap",
        className,
      )}
      style={{ color: c, background: `color-mix(in oklch, ${c} 10%, transparent)` }}
    >
      {icon}
      {children}
    </span>
  )
}

/** Thin horizontal meter: value vs a reference, with an optional target tick. */
export function Meter({
  value,
  max = 100,
  tone = "finance",
  height = 4,
  target,
  className,
  track,
}: {
  value: number
  max?: number
  tone?: "finance" | "risk" | "decision" | "positive" | "external" | "policy"
  height?: number
  target?: number
  className?: string
  track?: string
}) {
  const color = {
    finance: "var(--fin-release)",
    risk: "var(--risk-3)",
    decision: "var(--decision)",
    positive: "var(--positive)",
    external: "var(--external)",
    policy: "var(--policy)",
  }[tone]
  const w = Math.max(0, Math.min(100, (value / max) * 100))
  return (
    <div className={cn("relative w-full overflow-hidden rounded-full", className)} style={{ height, background: track ?? "var(--surface-3)" }}>
      <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${w}%`, background: color }} />
      {target !== undefined ? (
        <div
          className="absolute inset-y-0 w-px"
          style={{ left: `${Math.min(100, (target / max) * 100)}%`, background: "var(--ink)", opacity: 0.45 }}
        />
      ) : null}
    </div>
  )
}

/** Horizontal tick strip used for distribution readouts (no chart junk). */
export function Distribution({
  rows,
  showValue = true,
  className,
}: {
  rows: { label: string; value: number; color?: string; note?: string }[]
  showValue?: boolean
  className?: string
}) {
  const total = rows.reduce((s, r) => s + r.value, 0) || 1
  return (
    <div className={cn("flex flex-col", className)}>
      {rows.map((r) => (
        <div key={r.label} className="group flex items-center gap-2 py-[3px]">
          <span className="w-[92px] shrink-0 truncate text-[10.5px] text-[var(--ink-2)]">{r.label}</span>
          <div className="relative h-[7px] flex-1 overflow-hidden rounded-[2px] bg-[var(--surface-2)]">
            <div
              className="absolute inset-y-0 left-0 rounded-[2px] transition-[width] duration-500"
              style={{ width: `${(r.value / total) * 100}%`, background: r.color ?? "var(--fin-release)" }}
            />
          </div>
          {showValue ? (
            <span className="w-[26px] shrink-0 text-right font-mono text-[10px] font-medium text-[var(--ink-2)] tabular-nums">{r.value}</span>
          ) : null}
        </div>
      ))}
    </div>
  )
}
