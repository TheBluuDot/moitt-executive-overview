import { useEffect, useMemo, useState } from "react"
import { ArrowUpRight, CircleDot, Database } from "lucide-react"
import { cn } from "@/lib/utils"
import { ThemeProvider } from "@/lib/theme"
import { TopBar, MODULES, type ModuleCode } from "@/components/top-bar"
import { CommandPalette } from "@/components/command-palette"
import { TooltipProvider } from "@/components/ui/tooltip"
import {
  BriefStrip, CorrespondencePanel, DecisionQueue, DeliveryRisk, DirectivesPanel, ExternalPanel,
  FiscalCurve, MinistersDay, MoneyPanel, OperationsPanel, OutcomesPanel, PolicyPanel,
  PriorityTable, Scorecard,
} from "@/pages/overview"
import { ds, portfolio, scoreline, slippage, directives, executiveBrief } from "@/data/analytics"

/** The nav is a scroll-spy over real sections — every label lands somewhere. */
const SECTION_OF: Record<ModuleCode, string> = {
  overview: "brief",
  calendar: "day",
  directives: "oversight",
  portfolio: "ledger",
  impacts: "outcomes",
  external: "external",
  policy: "policy",
  operations: "operations",
}

function useScrollSpy() {
  const [active, setActive] = useState<ModuleCode>("overview")
  useEffect(() => {
    const entries = Object.entries(SECTION_OF)
    const onScroll = () => {
      let current: ModuleCode = "overview"
      for (const [code, id] of entries) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= 140) current = code as ModuleCode
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])
  return active
}

function go(code: ModuleCode) {
  document.getElementById(SECTION_OF[code])?.scrollIntoView({ behavior: "smooth", block: "start" })
}

function jump(anchor: string) {
  document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth", block: "start" })
}

function Overview() {
  const active = useScrollSpy()
  const exceptions = useMemo(
    () => 2 + portfolio.attention + slippage.length + scoreline.policyAtRisk + scoreline.engAtRisk + scoreline.opsOverdue,
    [],
  )

  return (
    <div className="min-h-svh bg-[var(--background)]">
      <TopBar active={active} onNavigate={go} extra={<CommandPalette onJump={jump} />} />

      <a href="#brief" className="skip-link">
        Skip to the numbers
      </a>

      <main id="main" className="mx-auto w-full max-w-[1720px] px-2 pt-2.5 pb-5 sm:px-3">
        {/* Masthead: one line of framing, then straight into the numbers. */}
        <div className="mb-2 flex flex-wrap items-end justify-between gap-x-4 gap-y-1.5">
          <div className="flex items-end gap-2.5">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="text-[17px] leading-none font-semibold tracking-[-0.03em] text-[var(--ink)]">The portfolio, this morning</h1>
                <span className="rounded-[3px] border border-[var(--line-strong)] px-1.5 py-[1.5px] font-mono text-[8.5px] font-semibold tracking-[0.06em] text-[var(--ink-3)]">
                  FY 2026-27
                </span>
              </div>
              <p className="mt-1 max-w-[96ch] text-[10.5px] leading-snug text-[var(--ink-2)]">
                <span className="text-[var(--ink)]">Where you are needed:</span> {executiveBrief.sentence}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="flex items-center gap-1 font-mono text-[9.5px] text-[var(--ink-3)]">
              <CircleDot className="size-2 text-[var(--positive)]" />
              {new Date(ds.meta.asOf).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })} PKT
            </span>
            <span className="h-2.5 w-px bg-[var(--line)]" />
            <span className="font-mono text-[9.5px] text-[var(--ink-3)]">
              {directives.rows.length} directives · {ds.projects.length} projects · {ds.engagements.length} engagements
            </span>
            <span className="h-2.5 w-px bg-[var(--line)]" />
            <span className="rounded-[3px] bg-[var(--risk-3)]/10 px-1.5 py-[2px] font-mono text-[9.5px] font-semibold text-[var(--risk-3)]">
              {exceptions} exceptions
            </span>
          </div>
        </div>

        <section id="brief" className="scroll-mt-[104px]">
          <BriefStrip />
        </section>

        {/* Decisions and the ledger they refer to. */}
        <section id="ledger" className="mt-2 scroll-mt-[104px]">
          <div className="grid grid-cols-1 gap-2 xl:grid-cols-12">
            <div className="xl:col-span-4">
              <DecisionQueue />
            </div>
            <div className="min-w-0 xl:col-span-8">
              <PriorityTable />
            </div>
          </div>
        </section>

        {/* Time, money vs plan, health. */}
        <div className="mt-2 grid grid-cols-1 gap-2 lg:grid-cols-12">
          <section id="day" className="scroll-mt-[104px] lg:col-span-3">
            <MinistersDay />
          </section>
          <div className="lg:col-span-5">
            <FiscalCurve />
          </div>
          <div className="lg:col-span-4">
            <Scorecard />
          </div>
        </div>

        {/* Money composition, directive compliance, delivery slippage. */}
        <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-12">
          <div className="xl:col-span-4">
            <MoneyPanel />
          </div>
          <section id="oversight" className="scroll-mt-[104px] xl:col-span-4">
            <DirectivesPanel />
          </section>
          <div className="xl:col-span-4">
            <DeliveryRisk />
          </div>
        </div>

        {/* Measured outcomes, then the machine that runs the ministry. */}
        <div className="mt-2 grid grid-cols-1 gap-2 lg:grid-cols-12">
          <section id="outcomes" className="scroll-mt-[104px] lg:col-span-7">
            <OutcomesPanel />
          </section>
          <section id="operations" className="scroll-mt-[104px] lg:col-span-5">
            <OperationsPanel />
          </section>
        </div>

        {/* Legislation, partners, correspondence — the outward-facing surface. */}
        <div className="mt-2 grid grid-cols-1 gap-2 lg:grid-cols-12">
          <section id="policy" className="scroll-mt-[104px] lg:col-span-5">
            <PolicyPanel />
          </section>
          <section id="external" className="scroll-mt-[104px] lg:col-span-4">
            <ExternalPanel />
          </section>
          <div className="lg:col-span-3">
            <CorrespondencePanel />
          </div>
        </div>

        <footer className="mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <Database className="size-3 shrink-0 text-[var(--ink-3)]" />
            <p className="min-w-0 text-[9.5px] leading-snug text-[var(--ink-3)]">
              <span className="font-medium text-[var(--ink-2)]">Derived, not duplicated.</span> Every figure is recomputed from the
              portal&apos;s own records — 7 projects, {directives.rows.length} directives, 14 engagements, 8 instruments,{" "}
              {ds.ops.cases.length} admin cases, {ds.ops.procurement.length} procurements, {ds.calendar.length} calendar entries.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <span className="font-mono text-[9px] tracking-[0.04em] text-[var(--ink-3)] uppercase">Demonstration data</span>
            <a
              href="https://moitt-portal.vercel.app"
              target="_blank"
              rel="noreferrer"
              className="focusable flex items-center gap-0.5 rounded text-[9.5px] font-medium text-[var(--decision)] hover:underline"
            >
              Source portal <ArrowUpRight className="size-2.5" />
            </a>
          </div>
        </footer>

        <nav className="mt-2 flex flex-wrap gap-1 md:hidden" aria-label="Jump to section">
          {MODULES.map((m) => (
            <button
              key={m.code}
              onClick={() => go(m.code)}
              className={cn(
                "rounded-md border border-[var(--line)] bg-[var(--surface)] px-2 py-1 text-[10px] text-[var(--ink-2)]",
                active === m.code && "border-[var(--decision)]/40 text-[var(--ink)]",
              )}
            >
              {m.label}
            </button>
          ))}
        </nav>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <TooltipProvider delay={150}>
        <Overview />
      </TooltipProvider>
    </ThemeProvider>
  )
}
