import {
  Moon, Sun, Monitor, Bell, ChevronDown, ShieldCheck, CircleDot,
  LayoutGrid, CalendarDays, ListChecks, FolderKanban, TrendingUp, Handshake, Scale, Wrench,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useDemoClock } from "@/lib/demo-clock"
import { useTheme } from "@/lib/theme"
import { ds, decisionQueue, parseDate } from "@/data/analytics"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Micro } from "@/components/kit"

export const MODULES = [
  { code: "overview", label: "Overview", icon: LayoutGrid, hint: "Executive brief" },
  { code: "calendar", label: "Calendar", icon: CalendarDays, hint: "Minister's day" },
  { code: "directives", label: "Directives", icon: ListChecks, hint: "Orders issued" },
  { code: "portfolio", label: "Portfolio", icon: FolderKanban, hint: "Projects & money" },
  { code: "impacts", label: "Outcomes", icon: TrendingUp, hint: "Delivery impact" },
  { code: "external", label: "Engagements", icon: Handshake, hint: "Partners & MoUs" },
  { code: "policy", label: "Legislation", icon: Scale, hint: "Instruments" },
  { code: "operations", label: "Operations", icon: Wrench, hint: "Ministry running" },
] as const

export type ModuleCode = (typeof MODULES)[number]["code"]

const headcounts: Record<string, number> = {
  directives: decisionQueue.counts.directive + 4,
  policy: 5,
  external: 3,
}

function Clock() {
  const c = useDemoClock()
  return (
    <div className="hidden items-center gap-1.5 rounded-md border border-[var(--line)] bg-[var(--surface-2)] px-2 py-[5px] lg:flex">
      <span className="relative flex size-[5px]">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--positive)] opacity-60" />
        <span className="relative inline-flex size-[5px] rounded-full bg-[var(--positive)]" />
      </span>
      <span className="font-mono text-[10.5px] font-semibold text-[var(--ink-2)] tabular-nums">{c.time}</span>
      <span className="text-[9px] tracking-[0.05em] text-[var(--ink-3)]">PKT</span>
      <span className="text-[9.5px] text-[var(--ink-3)]">
        {c.weekday} {c.day} {c.month}
      </span>
    </div>
  )
}

function ThemeControl() {
  const { mode, setMode, resolved } = useTheme()
  const opts = [
    { key: "light" as const, icon: Sun, label: "Light" },
    { key: "dark" as const, icon: Moon, label: "Dark" },
    { key: "system" as const, icon: Monitor, label: "System" },
  ]
  return (
    <div
      className="flex items-center gap-[2px] rounded-md border border-[var(--line)] bg-[var(--surface-2)] p-[2px]"
      role="radiogroup"
      aria-label="Colour theme"
    >
      {opts.map((o) => {
        const active = mode === o.key
        return (
          <Tooltip key={o.key}>
            <TooltipTrigger
              onClick={() => setMode(o.key)}
              role="radio"
              aria-checked={active}
              aria-label={`${o.label} theme`}
              className={cn(
                "focusable flex size-[22px] items-center justify-center rounded-[4px] transition-colors",
                active ? "bg-[var(--surface)] text-[var(--ink)] shadow-sm" : "text-[var(--ink-3)] hover:text-[var(--ink-2)]",
              )}
            >
              <o.icon className="size-3" strokeWidth={active ? 2.4 : 2} />
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-[11px]">
              {o.label} {mode === "system" && resolved ? `(${active ? resolved : ""})` : ""}
            </TooltipContent>
          </Tooltip>
        )
      })}
    </div>
  )
}

function Notifications() {
  const unread = decisionQueue.unread
  return (
    <Popover>
      <PopoverTrigger
        className="focusable relative flex size-8 items-center justify-center rounded-md border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-2)] transition-colors hover:bg-[var(--surface-2)]"
        aria-label={`Notifications, ${unread} unread`}
      >
        <Bell className="size-3.5" />
        {unread > 0 ? (
          <span className="absolute -top-1 -right-1 flex size-[14px] items-center justify-center rounded-full bg-[var(--risk-4)] font-mono text-[8.5px] font-bold text-white tabular-nums">
            {unread}
          </span>
        ) : null}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[340px] p-0">
        <div className="flex items-center justify-between border-b border-[var(--line)] px-3 py-2">
          <Micro>Escalated to you</Micro>
          <span className="font-mono text-[10px] text-[var(--risk-3)]">{unread} unread</span>
        </div>
        <ul className="divide-y divide-[var(--line)]">
          {ds.notifications.map((n) => (
            <li key={n.id} className="px-3 py-2">
              <div className="flex items-start gap-2">
                <CircleDot className="mt-0.5 size-2.5 shrink-0 text-[var(--risk-3)]" />
                <div className="min-w-0">
                  <p className="text-[11px] leading-snug font-medium text-[var(--ink)]">{n.title.replace(/^TEST\s*—\s*/, "")}</p>
                  <p className="mt-0.5 text-[10.5px] leading-snug text-[var(--ink-3)]">{n.body.replace(/^TEST DATA\s*—\s*/, "")}</p>
                  <p className="mt-1 font-mono text-[9.5px] text-[var(--ink-3)]">
                    {parseDate(n.createdAt.slice(0, 10))?.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <div className="border-t border-[var(--line)] px-3 py-2">
          <p className="text-[10px] leading-snug text-[var(--ink-3)]">
            Notification stream is part of the demonstration dataset.
          </p>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export function TopBar({
  active,
  onNavigate,
  extra,
}: {
  active: ModuleCode
  onNavigate: (m: ModuleCode) => void
  extra?: React.ReactNode
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--surface)]/92 backdrop-blur-md">
      <div className="flex h-[52px] items-center gap-3 px-3 sm:px-4">
        {/* Identity */}
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-[7px] bg-[var(--primary)] font-mono text-[11px] font-bold tracking-tight text-[var(--primary-foreground)]">
            IT
          </div>
          <div className="min-w-0 leading-none">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-[13px] font-semibold tracking-[-0.01em]">MoITT Executive Portal</span>
              <Badge
                variant="outline"
                className="hidden h-[15px] rounded-[3px] border-[var(--risk-2)]/45 px-1 font-mono text-[8.5px] font-bold tracking-[0.09em] text-[var(--risk-2)] sm:inline-flex"
              >
                DEMO
              </Badge>
            </div>
            <p className="mt-[3px] truncate text-[10px] text-[var(--ink-3)]">Ministry of IT &amp; Telecommunication</p>
          </div>
        </div>

        <div className="mx-1 hidden h-6 w-px bg-[var(--line)] md:block" />

        {/* Module rail */}
        <nav aria-label="Modules" className="no-scrollbar hidden min-w-0 flex-1 items-center gap-0.5 overflow-x-auto md:flex">
          {MODULES.map((m) => {
            const isActive = active === m.code
            const count = headcounts[m.code]
            return (
              <button
                key={m.code}
                onClick={() => onNavigate(m.code)}
                aria-current={isActive ? "page" : undefined}
                title={m.hint}
                className={cn(
                  "focusable group relative flex shrink-0 items-center gap-1.5 rounded-md px-2 py-[6px] text-[11.5px] font-medium transition-colors",
                  isActive
                    ? "bg-[var(--surface-2)] text-[var(--ink)]"
                    : "text-[var(--ink-2)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]",
                )}
              >
                <m.icon className={cn("size-3.5", isActive ? "text-[var(--decision)]" : "text-[var(--ink-3)]")} strokeWidth={2.1} />
                {m.label}
                {count ? (
                  <span
                    className={cn(
                      "ml-0.5 rounded-[3px] px-1 font-mono text-[9px] leading-[13px] font-semibold tabular-nums",
                      "bg-[var(--risk-3)]/12 text-[var(--risk-3)]",
                    )}
                  >
                    {count}
                  </span>
                ) : null}
              </button>
            )
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Clock />

          {extra}
          <ThemeControl />
          <Notifications />

          <div className="mx-0.5 hidden h-6 w-px bg-[var(--line)] lg:block" />

          <Popover>
            <PopoverTrigger className="focusable flex items-center gap-2 rounded-md py-1 pr-1 pl-1.5 transition-colors hover:bg-[var(--surface-2)]">
              <div className="hidden text-right leading-none sm:block">
                <div className="text-[11.5px] font-semibold">{ds.user.displayName}</div>
                <div className="mt-[3px] flex items-center justify-end gap-1 text-[9.5px] text-[var(--ink-3)]">
                  <ShieldCheck className="size-2.5" />
                  {ds.user.designation}
                </div>
              </div>
              <ChevronDown className="size-3 text-[var(--ink-3)]" />
            </PopoverTrigger>
            <PopoverContent align="end" className="w-[248px] p-0">
              <div className="border-b border-[var(--line)] px-3 py-2.5">
                <p className="text-[12px] font-semibold">{ds.user.displayName}</p>
                <p className="mt-0.5 text-[10.5px] text-[var(--ink-3)]">{ds.user.email}</p>
                <div className="mt-2 flex items-center gap-1.5">
                  <Badge variant="outline" className="h-[16px] rounded-[3px] px-1 text-[9px]">
                    {ds.user.roleLabel}
                  </Badge>
                  <Badge className="h-[16px] rounded-[3px] bg-[var(--risk-2)]/15 px-1 font-mono text-[9px] text-[var(--risk-2)]">
                    TEST ACCOUNT
                  </Badge>
                </div>
              </div>
              <dl className="grid grid-cols-2 gap-px bg-[var(--line)]">
                {[
                  { k: "Scopes", v: "14 modules" },
                  { k: "Writes", v: "Audited" },
                  { k: "Data", v: "Demo only" },
                  { k: "Session", v: "Local" },
                ].map((x) => (
                  <div key={x.k} className="bg-[var(--surface)] px-3 py-2">
                    <dt className="text-[9px] tracking-[0.06em] text-[var(--ink-3)] uppercase">{x.k}</dt>
                    <dd className="mt-0.5 font-mono text-[10.5px] text-[var(--ink-2)]">{x.v}</dd>
                  </div>
                ))}
              </dl>
              <div className="border-t border-[var(--line)] p-2">
                <Button variant="ghost" size="sm" className="h-7 w-full justify-start text-[11px] text-[var(--ink-2)]">
                  Switch account
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Mobile module rail */}
      <nav aria-label="Modules" className="no-scrollbar flex items-center gap-1 overflow-x-auto border-t border-[var(--line)] px-2 py-1.5 md:hidden">
        {MODULES.map((m) => (
          <button
            key={m.code}
            onClick={() => onNavigate(m.code)}
            className={cn(
              "flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium",
              active === m.code ? "bg-[var(--surface-2)] text-[var(--ink)]" : "text-[var(--ink-3)]",
            )}
          >
            <m.icon className="size-3" />
            {m.label}
          </button>
        ))}
      </nav>
    </header>
  )
}
