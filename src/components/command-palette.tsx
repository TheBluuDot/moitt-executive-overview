import { useEffect, useMemo, useRef, useState } from "react"
import { Command as CommandIcon, CornerDownLeft, Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ds } from "@/data/analytics"

/* Every record in the dataset is addressable: searching "cloud" should surface
   the programme, its directives, the MoU and the procurement in one place. */

type Hit = { id: string; label: string; note: string; group: string; anchor: string; terms: string }

const GROUP_ORDER = ["Projects", "Directives", "Engagements", "Legislation", "Operations", "Procurement"] as const

const stripTest = (s: string) => s.replace(/^TEST\s*[—-]\s*/i, "")

const fullIndex: Hit[] = [
  ...ds.projects.map((p) => ({
    id: `p-${p.id}`, label: p.name, anchor: "ledger", group: "Projects",
    note: `${p.organization} · ${p.budgetCategory} · ${p.physicalProgress}% / ${p.financialProgress}%`,
    terms: `${p.name} ${p.organization} ${p.budgetCategory} ${p.projectDirector}`.toLowerCase(),
  })),
  ...ds.directives.map((d) => ({
    id: d.id, label: stripTest(d.directive), anchor: "oversight", group: "Directives",
    note: `${d.status} · ${d.assignedTo} · ${d.deadline}`,
    terms: `${d.directive} ${d.relatedItem} ${d.assignedTo} ${d.organization} ${d.sourceType} ${d.status}`.toLowerCase(),
  })),
  ...ds.engagements.map((e) => ({
    id: `e-${e.id}`, label: e.name, anchor: "external", group: "Engagements",
    note: `${e.stage} · ${e.status} · ${e.assignedTo}`,
    terms: `${e.name} ${e.type} ${e.stage} ${e.status} ${e.assignedTo} ${e.nextStep}`.toLowerCase(),
  })),
  ...ds.policy.map((p) => ({
    id: p.id, label: p.title, anchor: "policy", group: "Legislation",
    note: `${p.stage} · ${p.owner} · target ${p.targetDate}`,
    terms: `${p.title} ${p.type} ${p.stage} ${p.status} ${p.owner} ${p.approvalForum}`.toLowerCase(),
  })),
  ...ds.ops.cases.map((c) => ({
    id: c.id, label: c.title, anchor: "operations", group: "Operations",
    note: `${c.status} · ${c.pendingWith} · due ${c.dueDate}`,
    terms: `${c.title} ${c.wing} ${c.pendingWith} ${c.status} ${c.category}`.toLowerCase(),
  })),
  ...ds.ops.procurement.map((p) => ({
    id: p.id, label: p.item, anchor: "operations", group: "Procurement",
    note: `${p.stage} · Rs ${(p.amount / 1e6).toFixed(2)}m · ${p.owner}`,
    terms: `${p.item} ${p.wing} ${p.stage} ${p.status} ${p.owner}`.toLowerCase(),
  })),
]

export function CommandPalette({ onJump }: { onJump: (anchor: string) => void }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState("")
  const [cursor, setCursor] = useState(0)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setOpen((v) => !v)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase()
    if (!needle) return fullIndex.filter((h) => h.group === "Projects").slice(0, 7)
    const scored = fullIndex
      .map((h) => {
        const l = h.label.toLowerCase()
        const score = l.startsWith(needle) ? 0 : l.includes(needle) ? 1 : h.terms.includes(needle) ? 2 : 99
        return { h, score }
      })
      .filter((x) => x.score < 99)
      .sort((a, b) => a.score - b.score || a.h.label.length - b.h.label.length)
    return scored.slice(0, 24).map((x) => x.h)
  }, [q])

  /** Grouped rows plus a stable flat index, computed in one pass (no render mutation). */
  const { grouped, indexOf } = useMemo(() => {
    const groups = GROUP_ORDER.map((g) => ({ g, items: results.filter((r) => r.group === g) })).filter((x) => x.items.length)
    const index = new Map<string, number>()
    let n = 0
    for (const group of groups) for (const item of group.items) index.set(item.id, n++)
    return { grouped: groups, indexOf: index }
  }, [results])

  // Typing resets the keyboard cursor — an update caused by the event, not an effect.
  const onQuery = (value: string) => {
    setQ(value)
    setCursor(0)
  }

  const onOpenChange = (next: boolean) => {
    setOpen(next)
    if (!next) {
      setQ("")
      setCursor(0)
    }
  }

  const activate = (h: Hit) => {
    setOpen(false)
    onJump(h.anchor)
  }

  const flat = grouped.flatMap((g) => g.items)

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setCursor((c) => Math.min(flat.length - 1, c + 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setCursor((c) => Math.max(0, c - 1))
    } else if (e.key === "Enter") {
      e.preventDefault()
      const target = flat[cursor]
      if (target) activate(target)
    } else if (e.key === "Escape") {
      setOpen(false)
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="focusable hidden items-center gap-1.5 rounded-md border border-[var(--line)] bg-[var(--surface-2)] px-1.5 py-[4px] text-[var(--ink-3)] transition-colors hover:text-[var(--ink-2)] lg:flex"
        aria-label="Search all records"
      >
        <Search className="size-3" />
        <span className="hidden text-[10px] sm:inline">Search records</span>
        <kbd className="ml-1 flex items-center gap-0.5 rounded-[3px] border border-[var(--line-strong)] bg-[var(--surface)] px-1 font-mono text-[8.5px]">
          <CommandIcon className="size-2" />K
        </kbd>
      </button>

      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogHeader className="sr-only">
          <DialogTitle>Search every record</DialogTitle>
          <DialogDescription>Projects, directives, engagements, legislation, operations and procurement.</DialogDescription>
        </DialogHeader>
        <DialogContent className="top-[12%] max-w-[620px] translate-y-0 gap-0 overflow-hidden p-0" showCloseButton={false}>
          <div className="flex items-center gap-2 border-b border-[var(--line)] px-3 py-2">
            <Search className="size-3.5 shrink-0 text-[var(--ink-3)]" />
            <input
              autoFocus
              value={q}
              onChange={(e) => onQuery(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Cloud, spectrum, NITB, 5G, procurement…"
              className="w-full bg-transparent text-[13px] text-[var(--ink)] outline-none placeholder:text-[var(--ink-3)]"
              aria-label="Query"
            />
            <kbd className="shrink-0 rounded-[3px] border border-[var(--line)] px-1 font-mono text-[8.5px] text-[var(--ink-3)]">
              esc
            </kbd>
          </div>

          <div ref={listRef} className="max-h-[52vh] overflow-y-auto px-1.5 py-1.5">
            {grouped.length === 0 ? (
              <p className="px-2 py-6 text-center text-[11.5px] text-[var(--ink-3)]">No record matches “{q}”.</p>
            ) : (
              grouped.map(({ g, items }) => (
                <div key={g} className="mb-1">
                  <div className="flex items-center gap-1.5 px-1.5 py-1">
                    <span className="font-mono text-[8.5px] font-semibold tracking-[0.07em] text-[var(--ink-3)] uppercase">{g}</span>
                    <span className="font-mono text-[8px] text-[var(--ink-3)]">{items.length}</span>
                    <div className="h-px flex-1 bg-[var(--line)]" />
                  </div>
                  {items.map((h) => {
                    const idx = indexOf.get(h.id) ?? 0
                    const active = idx === cursor
                    return (
                      <button
                        key={h.id}
                        onMouseMove={() => setCursor(idx)}
                        onClick={() => activate(h)}
                        className={cn(
                          "flex w-full items-center gap-2 rounded-[4px] px-1.5 py-[5px] text-left transition-colors",
                          active ? "bg-[var(--accent)] text-[var(--ink)]" : "text-[var(--ink-2)] hover:bg-[var(--surface-2)]",
                        )}
                      >
                        <span className="min-w-0 flex-1 truncate text-[11.5px]">{h.label}</span>
                        <span className="shrink-0 truncate font-mono text-[9px] text-[var(--ink-3)]">{h.note}</span>
                      </button>
                    )
                  })}
                </div>
              ))
            )}
          </div>

          <div className="flex items-center justify-between border-t border-[var(--line)] bg-[var(--surface-2)]/50 px-2.5 py-1.5">
            <span className="font-mono text-[9px] text-[var(--ink-3)]">{fullIndex.length} records indexed</span>
            <span className="flex items-center gap-1 font-mono text-[9px] text-[var(--ink-3)]">
              <CornerDownLeft className="size-2.5" /> to jump
              <span className="ml-2">↑↓ to move</span>
            </span>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
