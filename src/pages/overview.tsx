import { AlertTriangle, ArrowRight, CalendarClock, CircleAlert, Scale, Sparkles, Timer, TrendingDown } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  TODAY, decisionQueue, ds, directives, engagements, operations, overdueDays, parseDate, policy,
  portfolio, scoreline, slippage, todayAgenda, weekAhead, milestoneStats,
} from "@/data/analytics"
import { Distribution, Micro, Meter, Panel, PanelHead, RiskBadge, Tag } from "@/components/kit"
import { AgeRamp, CumulativeFiscal } from "@/components/charts"
import { toMinutes, useDemoClock } from "@/lib/demo-clock"

const fmt = (d: Date) => d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
const shortDate = (s: string) => {
  const d = parseDate(s)
  return d ? d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }) : s
}
const daysBetween = (a: Date, b: Date) => Math.round((a.getTime() - b.getTime()) / 86_400_000)
const clean = (s: string) => s.replace(/^TEST\s*[—-]\s*/i, "").replace(/^TEST DATA\s*[—-]\s*/i, "")

/* ============================ 1. BRIEF STRIP ============================ */
/* Four numbers that define the Minister's exposure this morning. Each one is
   a live count over the record set, each carries its own denominator. */

export function BriefStrip() {
  const queue = decisionQueue
  const oldestDir = directives.oldest[0]
  const oldest = Math.max(...directives.overdue.map((d) => overdueDays(d.deadline)))
  const worst = slippage[0]

  const cells = [
    {
      k: "Decisions on your desk",
      value: queue.items.length,
      of: queue.items.length,
      unit: "open",
      note: `${queue.counts.decision} policy · ${queue.counts.external} external · ${queue.counts.escalation} delivery`,
      color: "var(--risk-3)",
      icon: CircleAlert,
      ticks: [
        ...Array.from({ length: queue.counts.decision }, () => "var(--policy)"),
        ...Array.from({ length: queue.counts.external }, () => "var(--external)"),
        ...Array.from({ length: queue.counts.escalation }, () => "var(--risk-3)"),
        ...Array.from({ length: queue.counts.directive }, () => "var(--decision)"),
      ],
    },
    {
      k: "Allocation still unspent",
      value: (portfolio.unspent / 1e9).toFixed(1),
      prefix: "Rs",
      unit: "bn",
      of: 39.8,
      note: `${(100 - portfolio.utilization).toFixed(0)}% of the FY envelope · ${portfolio.overrunsTotal > 0 ? `Rs ${(portfolio.overrunsTotal / 1e9).toFixed(1)}bn overrun` : "no overruns"}`,
      color: "var(--fin-spend)",
      icon: Scale,
      ticks: Array.from({ length: 20 }, (_, i) => {
        const spent = portfolio.utilization / 100
        return i / 20 < spent ? "var(--fin-spend)" : i / 20 < portfolio.releaseRate / 100 ? "var(--fin-release)" : "var(--fin-alloc)"
      }),
    },
    {
      k: "Directives past deadline",
      value: directives.overdue.length,
      of: directives.total,
      unit: `of ${directives.total}`,
      note: `oldest ${oldest}d · ${clean(oldestDir?.assignedTo ?? "").replace("Test ", "")}`,
      color: "var(--risk-3)",
      icon: AlertTriangle,
      ticks: Array.from({ length: directives.total }, (_, i) => {
        if (i < directives.overdue.length) return "var(--risk-3)"
        if (i < directives.overdue.length + directives.completed.length) return "var(--positive)"
        return "var(--fin-release)"
      }),
    },
    {
      k: "Milestones past plan",
      value: slippage.length,
      of: milestoneStats.total,
      unit: `of ${milestoneStats.total}`,
      note: `worst ${worst?.late ?? 0}d · ${clean(worst?.org ?? "")}`,
      color: "var(--risk-4)",
      icon: CalendarClock,
      ticks: Array.from({ length: milestoneStats.total }, (_, i) =>
        i < slippage.length
          ? "var(--risk-4)"
          : i < slippage.length + milestoneStats.inProgress
            ? "var(--fin-release)"
            : "var(--positive)",
      ),
    },
  ]

  return (
    <div className="grid grid-cols-2 overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow-panel)] lg:grid-cols-4">
      {cells.map((c, i) => (
        <div
          key={c.k}
          className={cn(
            "relative px-3 py-2.5",
            i < 2 && "border-b border-[var(--line)] lg:border-b-0",
            i % 2 === 1 && "border-l border-[var(--line)]",
            i === 2 && "lg:border-l lg:border-[var(--line)]",
          )}
        >
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex min-w-0 items-center gap-1.5">
              <c.icon className="size-3 shrink-0" style={{ color: c.color }} />
              <Micro className="truncate">{c.k}</Micro>
            </div>
            <span className="shrink-0 font-mono text-[8.5px] text-[var(--ink-3)] tabular-nums">
              {Number(c.value) === c.of ? "all" : `${c.value} / ${c.of}`}
            </span>
          </div>
          <div className="mt-1.5 flex items-baseline gap-1">
            {c.prefix ? <span className="font-mono text-[11px] font-medium text-[var(--ink-3)]">{c.prefix}</span> : null}
            <span
              className="font-mono text-[23px] leading-none font-semibold tracking-[-0.025em] tabular-nums"
              style={{ color: c.color }}
            >
              {c.value}
            </span>
            <span className="text-[10px] font-medium text-[var(--ink-3)]">{c.unit}</span>
          </div>
          <p className="mt-1 line-clamp-1 text-[10px] leading-tight text-[var(--ink-3)]" title={c.note}>
            {c.note}
          </p>
          {/* Unit chart: one tick per record, coloured by state — the ratio, not a trend. */}
          <div className="mt-1.5 flex items-center gap-[1.5px]" aria-hidden="true" title={`${c.value} of ${c.of}`}>
            {c.ticks.map((t, j) => (
              <span
                key={j}
                className="h-[7px] flex-1 rounded-[0.5px]"
                style={{ background: t, opacity: t === "var(--fin-alloc)" ? 0.35 : 1 }}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

/* ============================ 2. DECISION QUEUE ============================ */

const kindMeta = {
  decision: { label: "Policy", tone: "policy" as const },
  directive: { label: "Directive", tone: "decision" as const },
  escalation: { label: "Delivery", tone: "risk" as const },
  external: { label: "External", tone: "external" as const },
  deadline: { label: "Deadline", tone: "neutral" as const },
}

export function DecisionQueue() {
  const rows = decisionQueue.items
  const total = rows.length
  return (
    <Panel className="h-full">
      <PanelHead
        title={
          <>
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--risk-3)] opacity-70" />
              <span className="relative inline-flex size-1.5 rounded-full bg-[var(--risk-3)]" />
            </span>
            Requires your decision
          </>
        }
        sub={`${total} open · severity, then age`}
        right={
          <button className="focusable flex items-center gap-1 rounded text-[10.5px] font-medium text-[var(--decision)] hover:underline">
            Queue <ArrowRight className="size-3" />
          </button>
        }
      />
      <ul className="flex-1 divide-y divide-[var(--line)]">
        {rows.map((r, i) => {
          const km = kindMeta[r.kind]
          return (
            <li
              key={r.id}
              className={cn(
                "group flex items-start gap-2 px-3 py-[6px] transition-colors hover:bg-[var(--surface-2)]",
                i === 0 && "bg-[var(--risk-4)]/[0.045]",
              )}
            >
              <span className="mt-[2px] shrink-0">
                <Tag color={km.tone}>{km.label}</Tag>
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] leading-tight font-medium text-[var(--ink)]" title={r.title}>
                  {clean(r.title)}
                </p>
                <p className="mt-[1px] truncate text-[9.5px] leading-tight text-[var(--ink-3)]" title={r.detail}>
                  {clean(r.detail)} <span className="text-[var(--line-strong)]">·</span> {clean(r.owner)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5 pt-[1px]">
                {r.age !== null && r.age > 0 ? (
                  <RiskBadge level={r.age > 30 ? 4 : r.age > 14 ? 3 : r.age > 7 ? 2 : 1}>{r.age}d</RiskBadge>
                ) : r.due ? (
                  <span className="font-mono text-[9.5px] text-[var(--ink-3)]">{shortDate(r.due)}</span>
                ) : null}
                <ChevronArrow />
              </div>
            </li>
          )
        })}
      </ul>
      <div className="flex items-center justify-between border-t border-[var(--line)] bg-[var(--surface-2)]/60 px-3 py-1.5">
        <span className="text-[10px] text-[var(--ink-3)]">
          Oldest unresolved <span className="font-mono font-semibold text-[var(--risk-3)]">{Math.max(...directives.overdue.map((d) => overdueDays(d.deadline)))}d</span>
        </span>
        <span className="font-mono text-[10px] text-[var(--ink-3)]">
          {directives.overdue.length}/{directives.rows.length} directives late
        </span>
      </div>
    </Panel>
  )
}

function ChevronArrow() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" className="text-[var(--ink-3)] opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true">
      <path d="M3.5 1.5 7 5l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/* ============================ 3. MINISTER'S DAY ============================ */

export function MinistersDay() {
  const { rows, next, busyMinutes } = todayAgenda
  const clock = useDemoClock()
  const untilNext = next ? toMinutes(next.startTime) - clock.minutes : 0
  const maxWeek = Math.max(...weekAhead.map((d) => d.count))

  return (
    <Panel className="h-full">
      <PanelHead
        title="Your day"
        sub={fmt(TODAY)}
        right={
          <div className="flex items-center gap-1">
            <span className="rounded-[3px] bg-[var(--surface-2)] px-1.5 py-[2px] font-mono text-[9.5px] text-[var(--ink-2)]">
              {rows.length} items
            </span>
            <span className="rounded-[3px] bg-[var(--decision)]/10 px-1.5 py-[2px] font-mono text-[9.5px] font-semibold text-[var(--decision)]">
              {(busyMinutes / 60).toFixed(1)}h
            </span>
          </div>
        }
      />
      <div className="flex flex-1 flex-col">
        {next ? (
          <div className="border-b border-[var(--line)] bg-[var(--decision)]/[0.05] px-3 py-2">
            <div className="flex items-center justify-between gap-2">
              <Micro className="text-[var(--decision)]">Next · {next.startTime}–{next.endTime}</Micro>
              <span className="flex items-center gap-1 font-mono text-[9px] text-[var(--ink-3)]">
                <Timer className="size-2.5" /> in {Math.max(0, untilNext)}m
              </span>
            </div>
            <p className="mt-1 text-[12px] leading-tight font-semibold text-[var(--ink)]">{next.title}</p>
            <p className="mt-[2px] text-[10px] text-[var(--ink-3)]">
              {next.location} <span className="text-[var(--line-strong)]">·</span> {clean(next.attendees?.split(";")[0] ?? "Minister's Office")}
            </p>
          </div>
        ) : null}
        <ol className="flex-1 divide-y divide-[var(--line)]">
          {rows.map((e) => {
            const isNext = e.id === next?.id
            const [sh, sm] = e.startTime.split(":").map(Number)
            const [eh, em] = e.endTime.split(":").map(Number)
            const mins = eh * 60 + em - (sh * 60 + sm)
            return (
              <li
                key={e.id}
                className={cn("flex items-center gap-2 px-3 py-[5px] text-[10.5px]", isNext ? "bg-[var(--decision)]/[0.05]" : "")}
              >
                <span className="w-[31px] shrink-0 font-mono text-[9.5px] font-medium text-[var(--ink-2)] tabular-nums">{e.startTime}</span>
                <span className={cn("min-w-0 flex-1 truncate", isNext ? "font-medium text-[var(--ink)]" : "text-[var(--ink-2)]")}>
                  {clean(e.title)}
                </span>
                <span className="shrink-0 font-mono text-[8.5px] text-[var(--ink-3)]">{mins}m</span>
                <span
                  className={cn("size-[5px] shrink-0 rounded-full", e.status === "Tentative" ? "bg-[var(--risk-1)]" : "bg-[var(--positive)]")}
                  title={e.status}
                />
              </li>
            )
          })}
        </ol>

        {/* Week load folded in — same question ("what does my time look like?"), no second panel. */}
        <div className="border-t border-[var(--line)] px-3 pt-1.5 pb-2">
          <div className="flex items-center justify-between">
            <Micro>Next 7 days</Micro>
            <span className="font-mono text-[9px] text-[var(--ink-3)]">{weekAhead.reduce((s, d) => s + d.count, 0)} commitments</span>
          </div>
          <div className="mt-1.5 flex items-end gap-1">
            {weekAhead.map((d, i) => {
              const h = 16 + (d.count / Math.max(1, maxWeek)) * 16
              const isToday = i === 0
              const weekend = d.label === "Sat" || d.label === "Sun"
              return (
                <div key={d.label + i} className="flex flex-1 flex-col items-center gap-[3px]">
                  <div
                    className="w-full rounded-[2px]"
                    style={{
                      height: h,
                      background: isToday
                        ? "var(--decision)"
                        : weekend
                          ? "var(--surface-3)"
                          : "color-mix(in oklch, var(--fin-release) 55%, var(--surface-3))",
                    }}
                    title={`${d.date.toDateString()} · ${d.count} commitments`}
                  />
                  <span className={cn("text-[8px] leading-none", isToday ? "font-semibold text-[var(--decision)]" : "text-[var(--ink-3)]")}>
                    {isToday ? "Tu" : d.label[0]}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </Panel>
  )
}

/* ============================ 4. MONEY (merged finance + composition) ============================ */

export function MoneyPanel() {
  const p = portfolio
  const cats = p.categories
  const colors: Record<string, string> = {
    PSDP: "var(--fin-alloc)",
    "Non-PSDP": "var(--fin-release)",
    "PM Directives": "var(--decision)",
  }
  return (
    <Panel className="h-full">
      <PanelHead
        title="Money"
        sub="7 projects · 3 funding instruments · FY 2026-27"
        right={<span className="font-mono text-[9.5px] text-[var(--ink-3)]">as at 01 Dec</span>}
      />
      <div className="flex flex-1 flex-col gap-3 p-3">
        {/* Waterfall: allocation → released → spent, with the two leak points annotated. */}
        <div>
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-[24px] leading-none font-semibold tracking-[-0.025em] text-[var(--ink)]">Rs 39.8bn</span>
            <span className="text-[9.5px] text-[var(--ink-3)]">allocation</span>
          </div>
          <div className="mt-2 flex h-[10px] w-full overflow-hidden rounded-[2px] bg-[var(--surface-2)]">
            <div className="h-full" style={{ width: `${p.utilization}%`, background: "var(--fin-spend)" }} title="Spent" />
            <div className="h-full" style={{ width: `${p.releaseRate - p.utilization}%`, background: "var(--fin-release)" }} title="Released, unspent" />
            <div className="h-full flex-1" style={{ background: "color-mix(in oklch, var(--fin-alloc) 38%, var(--surface-2))" }} title="Not released" />
          </div>
          <div className="mt-1.5 grid grid-cols-3 gap-2">
            {[
              { k: "Spent", v: `Rs ${(p.expenditure / 1e9).toFixed(1)}bn`, s: `${p.utilization.toFixed(0)}%`, c: "var(--fin-spend)" },
              { k: "Held", v: `Rs ${((p.release - p.expenditure) / 1e9).toFixed(1)}bn`, s: `${(p.burnRate - p.utilization).toFixed(0)}pp`, c: "var(--fin-release)" },
              { k: "Unreleased", v: `Rs ${((p.allocation - p.release) / 1e9).toFixed(1)}bn`, s: `${(100 - p.releaseRate).toFixed(0)}%`, c: "var(--fin-alloc)" },
            ].map((x) => (
              <div key={x.k}>
                <div className="flex items-center gap-1">
                  <span className="size-[6px] rounded-[1px]" style={{ background: x.c }} />
                  <span className="text-[9px] tracking-[0.03em] text-[var(--ink-3)] uppercase">{x.k}</span>
                </div>
                <div className="mt-[3px] font-mono text-[11px] leading-none font-semibold text-[var(--ink)] tabular-nums">{x.v}</div>
                <div className="mt-[2px] font-mono text-[9px] tabular-nums" style={{ color: x.c }}>{x.s}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="rule" />

        {/* Composition by instrument — the "who spends it" layer. */}
        <div>
          <div className="flex items-center justify-between">
            <Micro>By funding instrument</Micro>
            <span className="font-mono text-[9px] text-[var(--ink-3)]">overrun +{((p.revised / p.approved - 1) * 100).toFixed(1)}%</span>
          </div>
          <div className="mt-1.5 flex h-[8px] w-full overflow-hidden rounded-[2px]">
            {cats.map((c) => (
              <div
                key={c.key}
                className="h-full"
                style={{ width: `${c.share}%`, background: colors[c.key], borderLeft: c.key === "PSDP" ? undefined : "1px solid var(--surface)" }}
                title={`${c.key} · ${c.share.toFixed(1)}%`}
              />
            ))}
          </div>
          <div className="mt-1.5 flex flex-col gap-[2px]">
            {cats.map((c) => (
              <div key={c.key} className="flex items-center gap-1.5">
                <span className="size-[6px] shrink-0 rounded-[1px]" style={{ background: colors[c.key] }} />
                <span className="w-[74px] shrink-0 truncate text-[10px] text-[var(--ink-2)]">{c.key}</span>
                <span className="flex-1 text-right font-mono text-[9.5px] text-[var(--ink-3)] tabular-nums">{c.projects}p</span>
                <span className="w-[38px] text-right font-mono text-[10px] text-[var(--ink)] tabular-nums">{(c.allocation / 1e9).toFixed(1)}</span>
                <span className="w-[30px] text-right font-mono text-[10px] font-medium tabular-nums" style={{ color: colors[c.key] }}>
                  {c.share.toFixed(0)}%
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-auto">
          <div className="flex items-center justify-between border-t border-[var(--line)] pt-1.5">
            <Micro>Cost overrun vs approved</Micro>
            <span className="font-mono text-[9px] text-[var(--risk-3)]">
              {p.overruns.length} of {p.count} · Rs {(p.overrunsTotal / 1e9).toFixed(1)}bn
            </span>
          </div>
          <ul className="mt-1 divide-y divide-[var(--line)]">
            {p.overruns.map((o) => (
              <li key={o.name} className="flex items-center gap-1.5 py-[3px]">
                <span className="min-w-0 flex-1 truncate text-[9.5px] text-[var(--ink-2)]" title={clean(o.name)}>{clean(o.name)}</span>
                <span className="shrink-0 font-mono text-[9px] text-[var(--ink-3)] tabular-nums">+Rs {(o.delta / 1e9).toFixed(1)}bn</span>
                <span className="w-[30px] shrink-0 text-right font-mono text-[9px] font-semibold text-[var(--risk-3)] tabular-nums">
                  +{o.pct.toFixed(0)}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Panel>
  )
}

/* ============================ 5. FISCAL CURVE ============================ */

export function FiscalCurve() {
  const q = portfolio.quarters
  const last = q[3]
  return (
    <Panel className="h-full">
      <PanelHead
        title="Release vs spend against plan"
        sub="Cumulative, by quarter · straight-line plan for the full envelope"
        right={
          <span className="rounded-[3px] bg-[var(--risk-3)]/10 px-1.5 py-[2px] font-mono text-[9px] font-medium text-[var(--risk-3)]">
            {last.plan - last.release > 0 ? "trailing" : "ahead"} plan
          </span>
        }
      />
      <div className="flex flex-1 flex-col px-3 pt-2 pb-2.5">
        <CumulativeFiscal
          data={q.map((x) => ({ name: x.q, plan: +(x.plan / 1e9).toFixed(2), release: +(x.release / 1e9).toFixed(2), spend: +(x.expenditure / 1e9).toFixed(2) }))}
          height={170}
        />
        <div className="mt-2">
          <div className="flex items-center justify-between">
            <Micro>Quarterly variance against straight-line plan</Micro>
            <span className="font-mono text-[9px] text-[var(--risk-3)]">cumulative −Rs {((last.plan - last.release) / 1e9).toFixed(1)}bn</span>
          </div>
          <div className="mt-1 grid grid-cols-4 gap-px overflow-hidden rounded-[3px] border border-[var(--line)]">
            {q.map((x) => {
              const gap = x.release - x.plan
              const spendGap = x.expenditure - x.plan
              return (
                <div key={x.q} className="bg-[var(--surface-2)]/40 px-1.5 py-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[8.5px] text-[var(--ink-3)]">{x.q}</span>
                    <span className="font-mono text-[8.5px] font-semibold text-[var(--risk-3)] tabular-nums">
                      {(gap / 1e9).toFixed(1)}
                    </span>
                  </div>
                  <div className="mt-1 flex items-end gap-[2px]" aria-hidden="true">
                    <div className="w-1/2 rounded-[1px] bg-[var(--fin-release)]/70" style={{ height: Math.max(2, (x.release / last.plan) * 16) }} />
                    <div className="w-1/2 rounded-[1px] bg-[var(--fin-spend)]/70" style={{ height: Math.max(2, (x.expenditure / last.plan) * 16) }} />
                  </div>
                  <div className="mt-[2px] font-mono text-[7.5px] text-[var(--ink-3)]">−{(spendGap / 1e9).toFixed(1)} spend</div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </Panel>
  )
}

/* ============================ 6. DELIVERY RISK ============================ */

export function DeliveryRisk() {
  const max = Math.max(...slippage.map((s) => s.late))
  return (
    <Panel className="h-full">
      <PanelHead
        title="Delivery slippage"
        sub={`${slippage.length} milestones past planned date`}
        right={<RiskBadge level={4}>−{max}d worst</RiskBadge>}
      />
      <ul className="flex-1 divide-y divide-[var(--line)]">
        {slippage.map((s, i) => (
          <li key={s.project + s.title} className="px-3 py-[5px]">
            <div className="flex items-center gap-1.5">
              <span className="w-[9px] shrink-0 font-mono text-[8.5px] text-[var(--ink-3)]">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate text-[10.5px] leading-tight font-medium text-[var(--ink)]" title={s.title}>
                {clean(s.title)}
              </span>
              <span className="shrink-0 font-mono text-[9.5px] font-semibold text-[var(--risk-3)] tabular-nums">{s.late}d</span>
            </div>
            <div className="mt-[2px] flex items-center gap-1.5 pl-[15px]">
              <span className="w-[34px] shrink-0 truncate font-mono text-[8.5px] text-[var(--ink-3)]">{clean(s.org)}</span>
              <AgeRamp days={s.late} max={max} className="flex-1" />
              <span className="shrink-0 font-mono text-[8px] text-[var(--ink-3)]">{shortDate(s.planned)}</span>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between border-t border-[var(--line)] px-3 py-1.5">
        <span className="text-[9px] text-[var(--ink-3)]">Bar length = days past planned date</span>
        <button className="focusable flex items-center gap-0.5 text-[10px] font-medium text-[var(--decision)] hover:underline">
          Portfolio <ArrowRight className="size-2.5" />
        </button>
      </div>
    </Panel>
  )
}

/* ============================ 7. DIRECTIVE COMPLIANCE ============================ */

export function DirectivesPanel() {
  const sorted = [...directives.rows].sort((a, b) => {
    const rank = (d: { status: string; deadline: string }) =>
      d.status === "Overdue" ? -overdueDays(d.deadline) : d.status === "Completed" ? 1000 : 0
    return rank(a) - rank(b)
  })
  const buckets = [
    { k: "1–7d", n: directives.overdue.filter((d) => overdueDays(d.deadline) <= 7).length, c: "var(--risk-1)" },
    { k: "8–14d", n: directives.overdue.filter((d) => overdueDays(d.deadline) > 7 && overdueDays(d.deadline) <= 14).length, c: "var(--risk-2)" },
    { k: "15–30d", n: directives.overdue.filter((d) => overdueDays(d.deadline) > 14 && overdueDays(d.deadline) <= 30).length, c: "var(--risk-3)" },
    { k: ">30d", n: directives.overdue.filter((d) => overdueDays(d.deadline) > 30).length, c: "var(--risk-4)" },
  ]
  return (
    <Panel className="h-full">
      <PanelHead
        title="Directive compliance"
        sub={`${directives.overdue.length} of ${directives.total} past deadline`}
        right={
          <div className="flex items-center gap-1 font-mono text-[9.5px]">
            <span className="text-[var(--positive)]">{directives.completed.length}✓</span>
            <span className="text-[var(--line-strong)]">·</span>
            <span className="text-[var(--fin-release)]">{directives.onTrack.length}</span>
          </div>
        }
      />
      <div className="flex flex-1 flex-col p-3">
        {/* One tick per directive, ordered worst-first: the register as a hedgehog. */}
        <div className="flex items-center gap-[2px]">
          {sorted.map((d) => {
            const od = overdueDays(d.deadline)
            const color =
              d.status === "Completed"
                ? "var(--positive)"
                : d.status === "Overdue"
                  ? od > 30 ? "var(--risk-4)" : od > 14 ? "var(--risk-3)" : od > 7 ? "var(--risk-2)" : "var(--risk-1)"
                  : "var(--line-strong)"
            return (
              <span
                key={d.id}
                className="h-[22px] flex-1 rounded-[1px] transition-opacity hover:opacity-60"
                style={{ background: color, opacity: d.status === "Completed" ? 0.5 : 1 }}
                title={`${clean(d.directive)} — ${d.status}${od > 0 ? ` (${od}d late)` : ""}`}
              />
            )
          })}
        </div>
        <div className="mt-2 grid grid-cols-4 gap-1.5">
          {buckets.map((b) => (
            <div key={b.k} className="rounded-[3px] border border-[var(--line)] px-1.5 py-1">
              <div className="flex items-center gap-1">
                <span className="size-[5px] rounded-[1px]" style={{ background: b.c }} />
                <span className="font-mono text-[8.5px] text-[var(--ink-3)]">{b.k}</span>
              </div>
              <div className="mt-[2px] font-mono text-[12px] leading-none font-semibold tabular-nums" style={{ color: b.c }}>
                {b.n}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-2 flex items-center justify-between border-t border-[var(--line)] pt-1.5">
          <Micro>Oldest four</Micro>
          <span className="font-mono text-[9px] text-[var(--ink-3)]">assignee · age</span>
        </div>
        <ul className="mt-1 flex-1 divide-y divide-[var(--line)]">
          {directives.oldest.slice(0, 4).map((d) => (
            <li key={d.id} className="flex items-center gap-1.5 py-[4px]">
              <span className="min-w-0 flex-1 truncate text-[10px] text-[var(--ink-2)]" title={clean(d.directive)}>
                {clean(d.directive)}
              </span>
              <span className="shrink-0 truncate text-[8.5px] text-[var(--ink-3)]">{clean(d.assignedTo).replace("Test ", "")}</span>
              <span className="w-[24px] shrink-0 text-right font-mono text-[9.5px] font-semibold text-[var(--risk-3)] tabular-nums">
                {overdueDays(d.deadline)}d
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-2 flex items-center justify-between border-t border-[var(--line)] pt-1.5">
          <Micro>Issued by · and who is carrying it</Micro>
          <span className="font-mono text-[9px] text-[var(--ink-3)]">
            {ds.meetingMinutes.length} chaired reviews on record
          </span>
        </div>
        <div className="mt-1 grid grid-cols-2 gap-x-3">
          <div className="flex flex-col gap-y-[2px]">
            {directives.bySource.map(([source, n]) => (
              <div key={source} className="flex items-center gap-1.5">
                <span className="min-w-0 flex-1 truncate text-[9px]" title={source}>{source}</span>
                <div className="h-[4px] w-[30px] shrink-0 overflow-hidden rounded-[1px] bg-[var(--surface-2)]">
                  <div className="h-full rounded-[1px] bg-[var(--decision)]" style={{ width: `${(n / 18) * 100}%`, opacity: 0.85 }} />
                </div>
                <span className="w-[10px] shrink-0 text-right font-mono text-[9px] text-[var(--ink-2)] tabular-nums">{n}</span>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-y-[2px]">
            {[...directives.rows.reduce((m, d) => m.set(d.assignedTo, (m.get(d.assignedTo) ?? 0) + 1), new Map<string, number>())]
              .sort((a, b) => b[1] - a[1])
              .slice(0, 5)
              .map(([who, n]) => (
                <div key={who} className="flex items-center gap-1.5">
                  <span className="min-w-0 flex-1 truncate text-[9px] text-[var(--ink-2)]" title={who}>
                    {who.replace(/^Test /, "")}
                  </span>
                  <div className="h-[4px] w-[30px] shrink-0 overflow-hidden rounded-[1px] bg-[var(--surface-2)]">
                    <div className="h-full rounded-[1px] bg-[var(--risk-2)]" style={{ width: `${(n / 3) * 100}%` }} />
                  </div>
                  <span className="w-[10px] shrink-0 text-right font-mono text-[9px] text-[var(--ink-2)] tabular-nums">{n}</span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </Panel>
  )
}

/* ============================ 8. POLICY PIPELINE ============================ */

export function PolicyPanel() {
  const rows = [...ds.policy].sort((a, b) => overdueDays(b.targetDate) - overdueDays(a.targetDate))
  const order = [
    "Drafting",
    "Stakeholder Consultation",
    "Legal Vetting",
    "Inter-Ministerial Consultation",
    "Approval",
    "Legislative / Notification",
    "Implementation / Review",
  ]
  const short: Record<string, string> = {
    "Stakeholder Consultation": "Consult.",
    "Legal Vetting": "Legal",
    "Inter-Ministerial Consultation": "Inter-min.",
    Approval: "Approval",
    "Legislative / Notification": "Legislate",
    "Implementation / Review": "Implement",
  }
  const forumCount = rows.reduce((m, r) => m.set(r.approvalForum, (m.get(r.approvalForum) ?? 0) + 1), new Map<string, number>())

  return (
    <Panel className="h-full">
      <PanelHead
        title="Legislative pipeline"
        sub={`${rows.length} instruments · ${policy.overdue.length} past target · ${rows.filter((r) => r.type.includes("Bill") || r.type.includes("Amendment")).length} need Parliament`}
        right={
          <Tag color="policy" icon={<Scale className="size-2.5" />}>
            {rows.filter((r) => r.priority === "High").length} high
          </Tag>
        }
      />

      {/* Swimlane: stage on the left, instruments positioned by stage. */}
      <div className="flex flex-col gap-px border-b border-[var(--line)] p-2.5">
        {order.map((stage) => {
          const items = rows.filter((r) => r.stage === stage)
          return (
            <div key={stage} className="flex items-center gap-1.5">
              <span className="w-[52px] shrink-0 text-right text-[8.5px] leading-none text-[var(--ink-3)]">
                {short[stage] ?? stage}
              </span>
              <div className="flex min-h-[13px] flex-1 items-center gap-[3px]">
                {items.length === 0 ? (
                  <span className="h-px w-full bg-[var(--line)]" />
                ) : (
                  items.map((it) => {
                    const late = overdueDays(it.targetDate)
                    return (
                      <span
                        key={it.id}
                        className={cn(
                          "flex min-w-0 flex-1 items-center gap-1 rounded-[2px] border px-1 py-[1px] text-[8.5px] leading-[13px]",
                          late > 0
                            ? "border-[var(--risk-3)]/45 bg-[var(--risk-3)]/10 text-[var(--ink)]"
                            : "border-[var(--line)] bg-[var(--surface-2)] text-[var(--ink-2)]",
                        )}
                        title={`${it.title} — ${it.nextAction} · target ${shortDate(it.targetDate)}`}
                      >
                        {late > 0 ? <span className="shrink-0 font-mono text-[8px] font-bold text-[var(--risk-4)]">−{late}d</span> : null}
                        <span className="truncate">{it.title}</span>
                      </span>
                    )
                  })
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Register: one row per instrument, worst first. This is the decision surface. */}
      <div className="flex flex-1 flex-col px-2.5 pt-1.5">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-1">
          <Micro>Instrument register · next action</Micro>
          <span className="font-mono text-[8px] text-[var(--ink-3)]">days late · owner</span>
        </div>
        <ul className="divide-y divide-[var(--line)]">
          {rows.map((r) => {
            const late = overdueDays(r.targetDate)
            return (
              <li key={r.id} className="flex items-start gap-1.5 py-[3px]">
                <span
                  className="w-[24px] shrink-0 pt-[1px] text-right font-mono text-[9px] font-semibold tabular-nums"
                  style={{ color: late > 0 ? "var(--risk-4)" : "var(--ink-3)" }}
                >
                  {late > 0 ? `−${late}` : "—"}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-1">
                    <span className="truncate text-[9.5px] leading-tight font-medium text-[var(--ink)]" title={r.title}>{r.title}</span>
                    {r.priority === "High" ? <span className="shrink-0 text-[6px] text-[var(--risk-3)]">●</span> : null}
                  </div>
                  <div className="truncate text-[8.5px] leading-tight text-[var(--ink-3)]" title={r.nextAction}>{r.nextAction}</div>
                </div>
                <span className="w-[66px] shrink-0 truncate pt-[1px] text-right text-[8px] leading-tight text-[var(--ink-3)]" title={`${r.owner} · ${r.approvalForum}`}>
                  {r.owner}
                </span>
              </li>
            )
          })}
        </ul>

        <div className="mt-2 border-t border-[var(--line)] pt-1.5">
          <div className="flex items-center justify-between">
            <Micro>Target dates · next first</Micro>
            <span className="font-mono text-[8px] text-[var(--ink-3)]">parliamentary clock</span>
          </div>
          <div className="relative mt-1.5 h-[3px] w-full rounded-full bg-[var(--surface-3)]">
            {rows.map((r) => {
              const d = parseDate(r.targetDate)
              if (!d) return null
              const span = 240 // days from −150 to +90
              const pos = ((daysBetween(d, TODAY) + 150) / span) * 100
              if (pos < 0 || pos > 100) return null
              const late = overdueDays(r.targetDate)
              return (
                <span
                  key={r.id}
                  className="absolute top-1/2 size-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--surface)]"
                  style={{ left: `${pos}%`, background: late > 0 ? "var(--risk-3)" : "var(--positive)" }}
                  title={`${r.title} · target ${shortDate(r.targetDate)}`}
                />
              )
            })}
            <span className="absolute top-1/2 left-[62.5%] h-[9px] w-px -translate-x-1/2 -translate-y-1/2 bg-[var(--ink)]" title="today" />
          </div>
          <div className="mt-1 flex justify-between font-mono text-[8px] text-[var(--ink-3)]">
            <span>Aug 26</span>
            <span>Dec 26</span>
            <span>Apr 27</span>
          </div>
        </div>

        <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-[var(--line)] pt-1.5">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[8px] text-[var(--ink-3)]">
            {[...forumCount].map(([f, n]) => (
              <span key={f} className="flex items-center gap-0.5">
                <span className="size-[4px] rounded-[1px] bg-[var(--policy)]" />
                {f.replace("Inter-Ministerial Committee", "Inter-Min.").replace("Cabinet Committee", "Cab. Cttee")}
                <span className="font-mono text-[var(--ink-2)]">{n}</span>
              </span>
            ))}
          </span>
          <span className="shrink-0 font-mono text-[8.5px] text-[var(--risk-3)]">{rows.filter((r) => r.status === "Delayed").length} delayed</span>
        </div>
      </div>
    </Panel>
  )
}

/* ============================ 9. OUTCOMES ============================ */

export function OutcomesPanel() {
  const accents: Record<string, string> = {
    exports: "var(--fin-release)",
    jobs: "var(--policy)",
    training: "var(--positive)",
    fiber: "var(--fin-alloc)",
    coverage: "var(--decision)",
  }
  const parseGrowth = (change: string) => Number(change.replace(/[+%]/g, "").replace(" pp", "")) || 0
  const cards = ds.impacts.map((i) => ({
    id: i.id,
    title: i.title,
    value: i.value,
    delta: parseGrowth(i.change),
    deltaLabel: i.change,
    tone: accents[i.id] ?? "var(--ink-2)",
    note: i.breakdown.slice(1, 3).map((b) => `${b.value} ${b.label.toLowerCase()}`).join(" · "),
  }))

  return (
    <Panel className="h-full">
      <PanelHead
        title="Outcomes delivered"
        sub="Growth against the prior-year baseline · FY 2026-27"
        right={<Sparkles className="size-3 text-[var(--policy)]" />}
      />
      <div className="flex flex-col divide-y divide-[var(--line)]">
        {cards.map((c) => (
          <div key={c.id} className="flex items-center gap-2.5 px-3 py-[5px]">
            <div className="w-[112px] shrink-0">
              <div className="truncate text-[10px] leading-tight text-[var(--ink-2)]">{c.title}</div>
              <div className="mt-[1px] truncate text-[8.5px] leading-tight text-[var(--ink-3)]" title={c.note}>{c.note}</div>
            </div>
            <span className="w-[72px] shrink-0 text-right font-mono text-[11.5px] leading-none font-semibold tracking-[-0.01em] text-[var(--ink)] tabular-nums">
              {c.value}
            </span>
            <div className="flex-1">
              <Meter value={c.delta} max={40} tone="positive" height={5} />
            </div>
            <span className="w-[34px] shrink-0 text-right font-mono text-[10px] font-semibold tabular-nums" style={{ color: c.tone }}>
              {c.deltaLabel}
            </span>
          </div>
        ))}
      </div>

      <div className="border-t border-[var(--line)] px-2.5 py-1.5">
        <div className="flex items-center justify-between">
          <Micro>Contributing programmes</Micro>
          <span className="font-mono text-[8.5px] text-[var(--ink-3)]">{ds.trainings.length} of {ds.trainings.length} reporting</span>
        </div>
        <table className="mt-1 w-full">
          <tbody>
            {ds.trainings.map((t) => (
              <tr key={t.id} className="border-t border-[var(--line)]/60 first:border-0">
                <td className="max-w-0 truncate py-[2px] text-[9.5px] text-[var(--ink-2)]" title={`${t.description} — ${t.outcome}`}>
                  {t.programme}
                </td>
                <td className="w-[54px] shrink-0 truncate px-1 py-[2px] text-right font-mono text-[8.5px] text-[var(--ink-3)]">{t.owner}</td>
                <td className="w-[92px] shrink-0 py-[2px] text-right font-mono text-[9px] text-[var(--ink-2)]">{t.output}</td>
                <td className="w-[74px] shrink-0 py-[2px] pr-1 text-right">
                  <span
                    className={cn(
                      "rounded-[2px] px-1 py-[1px] font-mono text-[8px] font-semibold tracking-[0.03em] uppercase",
                      t.status === "Needs Push"
                        ? "bg-[var(--risk-3)]/12 text-[var(--risk-3)]"
                        : "bg-[var(--positive)]/12 text-[var(--positive)]",
                    )}
                  >
                    {t.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  )
}

/* ============================ 10. EXTERNAL ENGAGEMENTS ============================ */

export function ExternalPanel() {
  const att = engagements.attention
  const funnel = engagements.funnel
  const max = Math.max(...funnel.map((f) => f.count))

  return (
    <Panel className="h-full">
      <PanelHead
        title="External engagement"
        sub={`${engagements.active} active / ${engagements.total} · ${engagements.intl} international`}
        right={engagements.blocked.length ? <RiskBadge level={3}>{engagements.blocked.length} blocked</RiskBadge> : null}
      />
      <div className="flex flex-1 flex-col p-2.5">
        <div className="flex flex-col gap-[3px]">
          {funnel.map((f) => (
            <div key={f.stage} className="flex items-center gap-1.5">
              <span className="w-[92px] shrink-0 truncate text-[9px] text-[var(--ink-3)]" title={f.stage}>{f.stage}</span>
              <div className="h-[6px] flex-1 overflow-hidden rounded-[1px] bg-[var(--surface-2)]">
                <div
                  className="h-full rounded-[1px] bg-[var(--external)]"
                  style={{ width: `${(f.count / max) * 100}%`, opacity: f.count === 0 ? 0 : 0.9 }}
                />
              </div>
              <span className="w-[8px] text-right font-mono text-[9px] text-[var(--ink-2)] tabular-nums">{f.count}</span>
            </div>
          ))}
        </div>

        <div className="mt-2 flex items-center justify-between border-t border-[var(--line)] pt-1.5">
          <Micro>Needs a ministerial call</Micro>
          <span className="font-mono text-[9px] font-semibold text-[var(--external)]">{att.length}</span>
        </div>
        <ul className="mt-1 divide-y divide-[var(--line)]">
          {att.map((e) => {
            const late = overdueDays(e.nextFollowUp)
            return (
              <li key={e.id} className="py-[4px]">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-[10px] font-medium text-[var(--ink)]">{clean(e.name)}</span>
                  <Tag color="external" className="h-[13px] px-1 text-[8px]">{e.localIntl === "International" ? "INTL" : "LOCAL"}</Tag>
                  {e.status !== "Active" ? <RiskBadge level={3}>{e.status}</RiskBadge> : null}
                  <span className="ml-auto shrink-0 font-mono text-[8.5px] text-[var(--ink-3)]">{shortDate(e.nextFollowUp)}</span>
                  <span
                    className="w-[22px] shrink-0 text-right font-mono text-[8.5px] font-semibold tabular-nums"
                    style={{ color: late > 0 ? "var(--risk-3)" : "var(--positive)" }}
                    title={`follow-up ${late > 0 ? `${late} days overdue` : "ahead"}`}
                  >
                    {late > 0 ? `${late}d` : "ok"}
                  </span>
                </div>
                <p className="line-clamp-1 text-[8.5px] leading-tight text-[var(--ink-3)]">{e.ministerAttentionReason}</p>
              </li>
            )
          })}
        </ul>

        <div className="mt-1.5 flex items-center justify-between border-t border-[var(--line)] pt-1.5">
          <Micro>Decision owner</Micro>
          <span className="font-mono text-[8.5px] text-[var(--ink-3)]">leads</span>
        </div>
        <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-[2px]">
          {[...att.reduce((m, e) => m.set(e.identifiedBy, (m.get(e.identifiedBy) ?? 0) + 1), new Map<string, number>())]
            .sort((a, b) => b[1] - a[1])
            .map(([who, n]) => (
              <div key={who} className="flex items-center gap-1.5">
                <span className="min-w-0 flex-1 truncate text-[9px] text-[var(--ink-2)]" title={who}>{clean(who)}</span>
                <div className="h-[4px] w-[32px] shrink-0 overflow-hidden rounded-[1px] bg-[var(--surface-2)]">
                  <div className="h-full rounded-[1px] bg-[var(--decision)]" style={{ width: `${(n / 20) * 100}%` }} />
                </div>
                <span className="w-[8px] shrink-0 text-right font-mono text-[9px] text-[var(--ink-2)] tabular-nums">{n}</span>
              </div>
            ))}
        </div>
        <div className="mt-2 flex items-center justify-between border-t border-[var(--line)] pt-1.5">
          <Micro>By sector</Micro>
          <span className="font-mono text-[9px] text-[var(--ink-3)]">14 leads</span>
        </div>
        <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-[2px]">
          {Object.entries(
            engagements.rows.reduce<Record<string, number>>((a, e) => ((a[e.type] = (a[e.type] ?? 0) + 1), a), {}),
          )
            .sort((a, b) => b[1] - a[1])
            .map(([type, n]) => (
              <div key={type} className="flex items-center gap-1.5">
                <span className="min-w-0 flex-1 truncate text-[9px]" title={type}>{type}</span>
                <div className="h-[4px] w-[34px] shrink-0 overflow-hidden rounded-[1px] bg-[var(--surface-2)]">
                  <div className="h-full rounded-[1px] bg-[var(--external)]" style={{ width: `${(n / 14) * 100}%` }} />
                </div>
                <span className="w-[10px] shrink-0 text-right font-mono text-[9px] text-[var(--ink-2)] tabular-nums">{n}</span>
              </div>
            ))}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-[var(--line)] pt-1.5">
          <span className="flex items-center gap-1 text-[9px] text-[var(--ink-3)]">
            <span className="size-[5px] rounded-[1px] bg-[var(--risk-3)]" /> {engagements.blocked.length} blocked / paused
          </span>
          <span className="font-mono text-[9px] text-[var(--ink-3)]">oldest 144d</span>
        </div>
      </div>
    </Panel>
  )
}

/* ============================ 11. OPERATIONS ============================ */

export function OperationsPanel() {
  const o = operations
  const desks = [...o.open.reduce((m, c) => m.set(c.pendingWith, (m.get(c.pendingWith) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1])
  const stages = ["Requisition", "Administrative approval", "Procurement", "Purchase order", "Delivery", "Received"]
  return (
    <Panel className="h-full">
      <PanelHead
        title="Ministry operations"
        sub={`${o.open.length} open cases · ${o.overdue.length} past target`}
        right={<span className="font-mono text-[9.5px] text-[var(--ink-3)]">Rs {(o.procValue / 1e6).toFixed(1)}m</span>}
      />
      <div className="flex flex-1 flex-col p-2.5">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[4px] border border-[var(--line)]">
          {[
            { k: "Open cases", v: `${o.open.length}`, s: "across 6 desks", c: "var(--ink-2)" },
            { k: "Past target", v: `${o.overdue.length}`, s: "need escalation", c: "var(--risk-3)" },
            { k: "Awaiting approval", v: `${o.awaiting.length}`, s: "with 2 approvers", c: "var(--decision)" },
            { k: "Assets down", v: `${o.assets.filter((a) => a.status === "Under repair").length}`, s: `of ${o.assets.length} registered`, c: "var(--risk-2)" },
          ].map((x) => (
            <div key={x.k} className="flex items-baseline gap-1.5 bg-[var(--surface-2)]/50 px-1.5 py-1">
              <div className="font-mono text-[13px] leading-none font-semibold tabular-nums" style={{ color: x.c }}>{x.v}</div>
              <div className="min-w-0">
                <div className="truncate text-[8px] tracking-[0.04em] text-[var(--ink-3)] uppercase">{x.k}</div>
                <div className="truncate text-[8px] text-[var(--ink-3)]">{x.s}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-2">
          <Micro>Where work is stuck</Micro>
          <div className="mt-1">
            <Distribution
              rows={desks.slice(0, 4).map(([label, value]) => ({ label, value, color: "var(--risk-2)" }))}
            />
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between border-t border-[var(--line)] pt-1.5">
          <Micro>Procurement pipeline</Micro>
          <span className="font-mono text-[9px] text-[var(--risk-3)]">{o.procOverdue.length} late</span>
        </div>
        <div className="mt-1 flex items-end gap-[3px]">
          {stages.map((s) => {
            const n = o.procurement.filter((p) => p.stage === s).length
            return (
              <div key={s} className="flex flex-1 flex-col items-center gap-[2px]" title={`${s}: ${n}`}>
                <span className="font-mono text-[8.5px] text-[var(--ink-2)]">{n}</span>
                <div
                  className="w-full rounded-[1px]"
                  style={{ height: 6 + n * 4, background: "color-mix(in oklch, var(--fin-release) 65%, var(--surface-3))" }}
                />
                <span className="w-full truncate text-center text-[7px] text-[var(--ink-3)]">{s.split(" ")[0]}</span>
              </div>
            )
          })}
        </div>

        <div className="mt-2 flex items-center justify-between border-t border-[var(--line)] pt-1.5">
          <Micro>Past target date</Micro>
          <span className="font-mono text-[9px] text-[var(--ink-3)]">owner · days</span>
        </div>
        <ul className="mt-1 divide-y divide-[var(--line)]">
          {[...o.procOverdue, ...o.overdue.filter((c) => overdueDays(c.dueDate) > 12)]
            .slice(0, 4)
            .map((x) => {
              const title = "item" in x ? x.item : x.title
              const due = "item" in x ? x.dueDate : x.dueDate
              const owner = "item" in x ? x.owner : x.pendingWith
              return (
                <li key={title} className="flex items-center gap-1.5 py-[3px]">
                  <span className="min-w-0 flex-1 truncate text-[9.5px] text-[var(--ink-2)]" title={title}>{clean(title)}</span>
                  <span className="shrink-0 truncate text-[8.5px] text-[var(--ink-3)]">{clean(owner)}</span>
                  <span className="w-[22px] shrink-0 text-right font-mono text-[9px] font-semibold text-[var(--risk-3)] tabular-nums">
                    {overdueDays(due)}d
                  </span>
                </li>
              )
            })}
        </ul>
        <div className="mt-auto flex items-center justify-between border-t border-[var(--line)] pt-1.5">
          <span className="text-[9px] text-[var(--ink-3)]">
            {o.vacancies.length} vacant posts · {o.expiring.length} contracts expiring
          </span>
          <button className="focusable flex items-center gap-0.5 text-[9.5px] font-medium text-[var(--decision)] hover:underline">
            Operations <ArrowRight className="size-2.5" />
          </button>
        </div>
      </div>
    </Panel>
  )
}

/* ============================ 12. HEALTH SCORECARD ============================ */

export function Scorecard() {
  const s = scoreline
  const rows = [
    { k: "Physical progress", v: s.avgPhysical, good: s.avgPhysical > 65, fmt: `${s.avgPhysical.toFixed(0)}%`, d: "portfolio mean" },
    { k: "Financial progress", v: s.avgFinancial, good: s.avgFinancial > 60, fmt: `${s.avgFinancial.toFixed(0)}%`, d: "portfolio mean" },
    { k: "Release rate", v: s.releaseRate, good: s.releaseRate > 70, fmt: `${s.releaseRate.toFixed(0)}%`, d: "of allocation" },
    { k: "Absorption", v: s.burnRate, good: s.burnRate > 80, fmt: `${s.burnRate.toFixed(0)}%`, d: "of releases" },
    { k: "Directives on schedule", v: s.dirsOnSchedule, good: s.dirsOnSchedule > 60, fmt: `${s.dirsOnSchedule.toFixed(0)}%`, d: `${directives.overdue.length} late, ${directives.completed.length} closed` },
    {
      k: "Milestones delivered",
      v: (milestoneStats.completed / milestoneStats.total) * 100,
      good: milestoneStats.completed / milestoneStats.total > 0.5,
      fmt: `${milestoneStats.completed}/${milestoneStats.total}`,
      d: `${slippage.length} slipped, ${milestoneStats.inProgress} in flight`,
    },
    { k: "Admin cases late", v: (operations.overdue.length / operations.open.length) * 100, good: false, fmt: `${operations.overdue.length}/${operations.open.length}`, d: "past target date" },
    { k: "Escalated projects", v: (portfolio.attention / portfolio.count) * 100, good: false, fmt: `${portfolio.attention}/${portfolio.count}`, d: "marked by delivery" },
  ]
  return (
    <Panel className="h-full">
      <PanelHead title="Health scorecard" sub="The four questions the Cabinet will ask" />
      <div className="flex flex-1 flex-col divide-y divide-[var(--line)]">
        {rows.map((r) => (
          <div key={r.k} className="flex items-center gap-2 px-2.5 py-[6px]">
            <div className="min-w-0 flex-1">
              <div className="truncate text-[10px] leading-tight text-[var(--ink-2)]">{r.k}</div>
              <div className="mt-[1px] truncate text-[8.5px] leading-tight text-[var(--ink-3)]">{r.d}</div>
            </div>
            <div className="w-[64px] shrink-0">
              <Meter value={r.v} max={100} tone={r.good ? "positive" : "risk"} height={4} />
            </div>
            <span
              className="w-[32px] shrink-0 text-right font-mono text-[10.5px] font-semibold tabular-nums"
              style={{ color: r.good ? "var(--positive)" : "var(--risk-3)" }}
            >
              {r.fmt}
            </span>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between border-t border-[var(--line)] bg-[var(--surface-2)]/50 px-2.5 py-1.5">
        <span className="flex items-center gap-1 text-[9px] text-[var(--ink-3)]">
          <TrendingDown className="size-2.5 text-[var(--risk-3)]" /> Delivery gap
        </span>
        <span className="font-mono text-[10px] font-semibold text-[var(--risk-3)]">+{s.deliveryGap.toFixed(1)}pp</span>
      </div>
    </Panel>
  )
}

/* ============================ 13. PRIORITY LEDGER ============================ */

export function PriorityTable() {
  const rows = [...ds.projects].sort(
    (a, b) => (b.priority ? 1 : 0) - (a.priority ? 1 : 0) || b.allocation - a.allocation,
  )
  const maxAlloc = Math.max(...rows.map((r) => r.allocation))
  return (
    <Panel className="h-full">
      <PanelHead
        title="Project ledger"
        sub="All seven projects · physical vs financial · allocation, burn, next milestone"
        right={
          <div className="flex items-center gap-1">
            <Tag color="risk">{portfolio.attention} escalate</Tag>
            <Tag color="decision">{portfolio.priority} priority</Tag>
          </div>
        }
      />
      <div className="flex-1 overflow-x-auto">
        <table className="w-full border-collapse text-[10px]">
          <thead>
            <tr className="border-b border-[var(--line)]">
              {[
                { h: "Project", align: "left", w: "" },
                { h: "Org", align: "left", w: "w-[42px]" },
                { h: "Type", align: "left", w: "w-[58px]" },
                { h: "Physical / Financial", align: "left", w: "w-[112px]" },
                { h: "Alloc", align: "right", w: "w-[70px]" },
                { h: "Burn", align: "right", w: "w-[38px]" },
                { h: "Next milestone", align: "right", w: "" },
                { h: "Slip", align: "right", w: "w-[36px]" },
                { h: "", align: "right", w: "w-[40px]" },
              ].map((c, i) => (
                <th
                  key={c.h + i}
                  className={cn(
                    "bg-[var(--surface-2)]/60 px-1.5 py-[4px] text-[8px] font-semibold tracking-[0.055em] whitespace-nowrap text-[var(--ink-3)] uppercase",
                    c.align === "right" ? "text-right" : "text-left",
                    c.w,
                    i === 0 && "pl-3",
                    i === 8 && "pr-3",
                  )}
                >
                  {c.h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => {
              const late = overdueDays(p.nextMilestoneDate)
              const burn = (p.expenditure / p.release) * 100
              const rel = (p.release / p.allocation) * 100
              return (
                <tr key={p.id} className="group border-b border-[var(--line)] last:border-0 hover:bg-[var(--surface-2)]/60">
                  <td className="max-w-0 py-[5px] pr-1.5 pl-3">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={cn("w-[8px] shrink-0 text-[9px]", p.priority ? "text-[var(--risk-2)]" : "text-transparent")}
                        role={p.priority ? "img" : undefined}
                        aria-label={p.priority ? "Priority project" : undefined}
                      >
                        ★
                      </span>
                      <div className="min-w-0">
                        <div className="truncate font-medium text-[var(--ink)]" title={p.name}>{p.name}</div>
                        <div className="mt-[1px] flex items-center gap-1">
                          <div className="h-[3px] w-[46px] overflow-hidden rounded-full bg-[var(--surface-3)]">
                            <div className="h-full rounded-full bg-[var(--fin-alloc)]" style={{ width: `${(p.allocation / maxAlloc) * 100}%` }} />
                          </div>
                          <span className="truncate font-mono text-[8px] text-[var(--ink-3)]">{clean(p.projectDirector).replace("Director ", "Dir ")}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-1.5 py-[5px] font-mono text-[9px] text-[var(--ink-3)]">{p.organization}</td>
                  <td className="px-1.5 py-[5px]">
                    <Tag color={p.budgetCategory === "PSDP" ? "finance" : p.budgetCategory === "PM Directives" ? "decision" : "external"} className="h-[13px] px-1 text-[8px]">
                      {p.budgetCategory === "PM Directives" ? "PM Dir" : p.budgetCategory}
                    </Tag>
                  </td>
                  <td className="px-1.5 py-[5px]">
                    <div className="flex items-center gap-1">
                      <span className="w-[24px] shrink-0 text-right font-mono text-[9.5px] font-medium text-[var(--fin-spend)] tabular-nums">{p.physicalProgress}%</span>
                      <div className="relative flex-1">
                        <div className="h-[3px] overflow-hidden rounded-full bg-[var(--line-strong)]/45">
                          <div className="h-full rounded-full bg-[var(--fin-spend)]" style={{ width: `${p.physicalProgress}%` }} />
                        </div>
                        <div className="mt-[2px] h-[3px] overflow-hidden rounded-full bg-[var(--line-strong)]/45">
                          <div className="h-full rounded-full bg-[var(--decision)]" style={{ width: `${p.financialProgress}%` }} />
                        </div>
                      </div>
                      <span className="w-[24px] shrink-0 font-mono text-[9.5px] text-[var(--decision)] tabular-nums">{p.financialProgress}%</span>
                    </div>
                  </td>
                  <td className="px-1.5 py-[5px] text-right font-mono text-[10px] whitespace-nowrap text-[var(--ink)] tabular-nums">
                    {(p.allocation / 1e9).toFixed(1)}
                    <span className="ml-[2px] text-[7.5px] text-[var(--ink-3)]">bn</span>
                  </td>
                  <td className="px-1.5 py-[5px] text-right">
                    <span
                      className="font-mono text-[9.5px] font-medium tabular-nums"
                      style={{ color: burn > 85 ? "var(--risk-3)" : burn < 65 ? "var(--risk-2)" : "var(--fin-spend)" }}
                      title={`Released ${rel.toFixed(0)}% of allocation`}
                    >
                      {burn.toFixed(0)}%
                    </span>
                  </td>
                  <td className="max-w-[150px] px-1.5 py-[5px] text-right">
                    <div className="truncate text-[9.5px] text-[var(--ink-2)]" title={clean(p.nextMilestone)}>{clean(p.nextMilestone)}</div>
                    <div className="font-mono text-[8px] text-[var(--ink-3)]">{p.nextMilestoneDate}</div>
                  </td>
                  <td className="px-1.5 py-[5px] text-right">
                    {late > 0 ? (
                      <span className="font-mono text-[9.5px] font-semibold text-[var(--risk-3)] tabular-nums">−{late}d</span>
                    ) : (
                      <span className="font-mono text-[9.5px] text-[var(--positive)]">ok</span>
                    )}
                  </td>
                  <td className="px-1.5 py-[5px] pr-3 text-right">
                    {p.attentionRequired ? <RiskBadge level={3}>act</RiskBadge> : <span className="font-mono text-[9px] text-[var(--ink-3)]">—</span>}
                  </td>
                </tr>
              )
            })}
          </tbody>
          <tfoot>
            <tr className="border-t border-[var(--line-strong)] bg-[var(--surface-2)]/70">
              <td className="py-[5px] pl-3 text-[9px] font-semibold text-[var(--ink-2)]" colSpan={3}>
                Portfolio · 7 projects
              </td>
              <td className="px-1.5 py-[5px] font-mono text-[9px] text-[var(--ink-2)]">
                {scoreline.avgPhysical.toFixed(0)}% / {scoreline.avgFinancial.toFixed(0)}%
              </td>
              <td className="px-1.5 py-[5px] text-right font-mono text-[9.5px] font-semibold text-[var(--ink)]">
                {(portfolio.allocation / 1e9).toFixed(1)}bn
              </td>
              <td className="px-1.5 py-[5px] text-right font-mono text-[9.5px] text-[var(--fin-spend)]">
                {portfolio.burnRate.toFixed(0)}%
              </td>
              <td className="px-1.5 py-[5px] text-right font-mono text-[9px] text-[var(--ink-3)]">—</td>
              <td className="px-1.5 py-[5px] text-right font-mono text-[9px] font-semibold text-[var(--risk-3)]">
                {slippage.length}
              </td>
              <td className="px-1.5 py-[5px] pr-3 text-right font-mono text-[9px] text-[var(--ink-2)]">
                {portfolio.attention}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </Panel>
  )
}

/* ============================ 14. CORRESPONDENCE ============================ */

export function CorrespondencePanel() {
  const replies = directives.unreadReplies
  const pmo = [
    { id: "PMS-003", title: "PMO follow-up on IT export figures", due: "12 Nov 2026", status: "Acknowledged", owner: "Test Wing Head" },
    { id: "PMS-001", title: "PMO query on broadband coverage in Balochistan", due: "05 Nov 2026", status: "Open", owner: "Test Focal Person" },
  ]
  return (
    <Panel className="h-full">
      <PanelHead
        title="Correspondence"
        sub="PMO, Council and directive replies awaiting you"
        right={<span className="rounded-[3px] bg-[var(--decision)]/10 px-1.5 py-[2px] font-mono text-[9.5px] font-semibold text-[var(--decision)]">{replies.length + pmo.length}</span>}
      />
      <div className="flex flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-[var(--line)] bg-[var(--surface-2)]/40 px-2.5 py-1">
          <Micro className="text-[var(--external)]">Prime Minister&apos;s Office</Micro>
          <span className="font-mono text-[8.5px] text-[var(--ink-3)]">219 directives · 0 overdue</span>
        </div>
        <ul className="divide-y divide-[var(--line)]">
          {pmo.map((p) => (
            <li key={p.id} className="px-2.5 py-[5px]">
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-[8.5px] text-[var(--external)]">{p.id}</span>
                <span className="min-w-0 flex-1 truncate text-[10px] text-[var(--ink)]">{clean(p.title)}</span>
                <RiskBadge level={overdueDays(p.due) > 0 ? 3 : 1}>{shortDate(p.due)}</RiskBadge>
              </div>
              <div className="mt-[1px] flex items-center gap-1 pl-[42px] text-[8.5px] text-[var(--ink-3)]">
                <span>{clean(p.owner)}</span>
                <span className="text-[var(--line-strong)]">·</span>
                <span>{p.status}</span>
                <span className="text-[var(--line-strong)]">·</span>
                <span className="truncate">due {shortDate(p.due)}</span>
              </div>
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-between border-y border-[var(--line)] bg-[var(--surface-2)]/40 px-2.5 py-1">
          <Micro className="text-[var(--decision)]">Directive replies</Micro>
          <span className="font-mono text-[8.5px] text-[var(--ink-3)]">{replies.length} unread</span>
        </div>
        <ul className="flex-1 divide-y divide-[var(--line)]">
          {replies.slice(0, 3).map((r) => {
            const d = ds.directives.find((x) => x.id === r.directiveId)
            return (
              <li key={r.id} className="px-2.5 py-[5px]">
                <div className="flex items-center gap-1.5">
                  <span className="size-[4px] shrink-0 rounded-full bg-[var(--decision)]" />
                  <span className="min-w-0 flex-1 truncate text-[10px] font-medium text-[var(--ink)]" title={clean(d?.directive ?? "")}>
                    {clean(d?.directive ?? "")}
                  </span>
                  {r.urgency === "Urgent" ? <RiskBadge level={3}>urgent</RiskBadge> : null}
                  <span className="shrink-0 font-mono text-[8.5px] text-[var(--ink-3)]">{shortDate(r.displayTime)}</span>
                </div>
                <p className="mt-[1px] truncate pl-[10px] text-[8.5px] text-[var(--ink-3)]">{clean(r.sender)} · {clean(r.senderOrganization)}</p>
                <p className="mt-[1px] line-clamp-2 pl-[10px] text-[8.5px] leading-snug text-[var(--ink-3)]/80" title={r.body}>
                  {clean(r.body)}
                </p>
              </li>
            )
          })}
        </ul>
        <div className="mt-1.5 flex items-center justify-between border-t border-[var(--line)] px-2.5 pt-1.5">
          <Micro>Reply quality</Micro>
          <span className="font-mono text-[8.5px] text-[var(--ink-3)]">
            {ds.replies.filter((r) => r.sufficiency === "Sufficient").length}/{ds.replies.length} sufficient
          </span>
        </div>
        <ul className="mt-1 flex-1 divide-y divide-[var(--line)]">
          {replies.slice(3, 5).map((r) => {
            const d = ds.directives.find((x) => x.id === r.directiveId)
            return (
              <li key={r.id} className="flex items-center gap-1.5 px-2.5 py-[4px]">
                <span className="size-[4px] shrink-0 rounded-full bg-[var(--decision)]/60" />
                <span className="min-w-0 flex-1 truncate text-[9px] text-[var(--ink-2)]">{clean(d?.directive ?? "")}</span>
                <span className="shrink-0 font-mono text-[8px] text-[var(--ink-3)]">{shortDate(r.displayTime)}</span>
              </li>
            )
          })}
        </ul>
        <div className="mt-auto grid grid-cols-3 gap-px border-t border-[var(--line)] bg-[var(--line)]">
          {[
            { k: "Council", v: 1 },
            { k: "PMO late", v: 1 },
            { k: "Urgent", v: ds.replies.filter((r) => r.urgency === "Urgent").length },
          ].map((x) => (
            <div key={x.k} className="bg-[var(--surface)] px-2.5 py-1">
              <div className="text-[8px] tracking-[0.04em] text-[var(--ink-3)] uppercase">{x.k}</div>
              <div className="font-mono text-[11px] leading-none font-semibold text-[var(--risk-3)]">{x.v}</div>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  )
}
