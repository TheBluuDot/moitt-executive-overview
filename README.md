# MoITT Executive Overview

A decision-dense executive dashboard for Pakistan's Ministry of Information Technology & Telecommunication, built as a pure front-end portfolio piece from the demonstration dataset published at [moitt-portal.vercel.app](https://moitt-portal.vercel.app).

No backend. No API keys. Every number on the page is **derived at render time** from the portal's own mock records — nothing is hand-typed into a tile.

---

## What this is

The source portal is a multi-module government system: projects, directives, calendar, engagements, legislation, operations, impacts. Each module is deep but isolated. A minister does not open seven modules; a minister needs **one screen that ranks the whole ministry by what needs a decision first**.

This is that screen.

## Design decisions, and why

**Information hierarchy over symmetry.** The grid is 12-column and deliberately unequal: the project ledger gets 8 columns because it is the widest table; the decision queue gets 4 because it is a ranked list. Every panel is sized to its content, not to a decorative grid.

**Colour is a control channel, never decoration.**

| Hue | Meaning | Where it appears |
|---|---|---|
| cyan / teal ramp | money in motion | allocation → release → expenditure |
| amber → orange → red ramp | severity and age | overdue days, milestone slip, risk badges |
| indigo | governance authority | decisions, approvals, the "next" appointment |
| blue | outside the ministry | engagements, partners, PMO correspondence |
| violet | legislative instruments | policy pipeline, delayed items |
| emerald | delivered / on schedule | completions, healthy meters |

A colour never carries meaning that is also not stated in text or number, so the page survives greyscale printing — which it also supports (`@media print`).

**Density without repetition.** Each figure appears exactly once, in the panel where it is needed. Portfolio finance is a waterfall (allocation → release → spend) rather than three separate tiles; the health scorecard holds ratios, not the currency amounts already shown above it.

**Redundant encoding.** Bars carry numbers, severity badges carry day counts, the fiscal chart carries an explicit "trailing plan" gap. Nothing depends on hover to be understood; hover and focus only *add* detail.

**Print is a first-class medium.** A minister forwards pages. The print stylesheet forces a light surface, drops chrome, and keeps panels unbroken across page boundaries.

## Accessibility

- Single `h1`, section headings in document order, skip link to the numbers.
- Every interactive element is keyboard reachable with a visible focus ring; the search palette is fully operable with `↑ ↓ Enter Esc`.
- Charts are `role="img"` with text alternatives; state is never colour-only.
- `prefers-reduced-motion` disables every transition and animation.
- Contrast audited programmatically against resolved backgrounds in both themes.

## Stack

React 19 · Vite · Tailwind CSS v4 · shadcn/ui (base-ui primitives) · hand-drawn SVG charts (no chart library) · Geist + Geist Mono.

Charts are hand-drawn on purpose: a library would have brought a legend, a tooltip layer and a default palette, each of which would have added pixels without adding meaning.

## Light and dark

Semantic OKLCH tokens defined once, resolved per theme. Theme is resolved before first paint by an inline script, so there is no flash; the control offers light / dark / follow-system.

## Running

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # static output in dist/
```

## Data provenance

`src/data/dataset.json` is a trimmed export of the source portal's own demonstration records: 7 projects with quarter-by-quarter release and expenditure, 21 milestones, 27 directives and 6 replies, 14 engagements, 8 legislative instruments, 16 administrative cases, 12 procurements, 16 HR records, 15 assets, 410 calendar entries, 7 programme outcome records.

`src/data/analytics.ts` is the only place any aggregate is computed. It exports the portfolio roll-up, milestone slippage, directive ageing, engagement funnel, policy pipeline, operations pressure, today's agenda and the single-sentence executive brief. If a number is on screen, it was computed there.
