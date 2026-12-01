import raw from "@/data/dataset.json";

/* ---------- domain types (mirror of the mock dataset) ---------- */
export type Project = {
  id: number;
  name: string;
  organization: string;
  budgetCategory: "PSDP" | "Non-PSDP" | "PM Directives";
  status: string;
  physicalProgress: number;
  financialProgress: number;
  approvedCost: number;
  revisedCost: number;
  allocation: number;
  release: number;
  expenditure: number;
  releaseQuarters: number[];
  expenditureQuarters: number[];
  startDate: string;
  expectedCompletion: string;
  projectDirector: string;
  nextMilestone: string;
  nextMilestoneDate: string;
  priority: boolean;
  attentionRequired: boolean;
  attentionIssue: string | null;
};

export type Directive = {
  id: string;
  directive: string;
  relatedItem: string;
  sourceType: string;
  assignedTo: string;
  organization: string;
  deadlineType: string;
  deadline: string;
  status: string;
  lastUpdate: string;
  issuedOn: string;
  meeting: string;
  priority?: string;
  workStatus?: string;
  daysLeft?: number;
};

export type Engagement = {
  id: number;
  dateIdentified: string;
  name: string;
  localIntl: string;
  type: string;
  stage: string;
  status: string;
  identifiedBy: string;
  assignedTo: string;
  priority: string;
  strategicValue: string;
  potentialValue: string;
  ministerAttentionRequired: boolean;
  ministerAttentionReason: string;
  nextFollowUp: string;
  lastAction: string;
  lastActionDate: string;
  nextStep: string;
};

export type PolicyItem = {
  id: string;
  title: string;
  type: string;
  stage: string;
  status: string;
  owner: string;
  leadOrganization: string;
  approvalForum: string;
  priority: string;
  dateInitiated: string;
  targetDate: string;
  lastAction: string;
  nextAction: string;
  attentionRequired?: boolean;
  attentionReason?: string;
};

export type Milestone = {
  id: number;
  title: string;
  plannedDate: string;
  actualDate: string | null;
  status: string;
  tasks: { id: string; title: string; responsible: string; plannedDate: string; status: string }[];
};

export type CaseRecord = {
  id: string;
  title: string;
  category: string;
  wing: string;
  pendingWith: string;
  priority: string;
  status: string;
  openedAt: string;
  lastActionAt: string;
  dueDate: string;
  stage: string;
  nextAction: string;
};

export type Procurement = {
  id: string;
  item: string;
  wing: string;
  amount: number;
  stage: string;
  status: string;
  owner: string;
  dueDate: string;
  contractEnd: string;
  lastActionAt: string;
};

export type HrRecord = {
  id: string;
  title: string;
  wing: string;
  scale: string;
  stage: string;
  status: string;
  owner: string;
  project: string;
  lastMove: string;
  targetDate: string;
};

export type AssetRecord = {
  id: string;
  tag: string;
  item: string;
  category: string;
  wing: string;
  custodian: string;
  location: string;
  condition: string;
  status: string;
  purchased: string;
  maintenanceDate: string;
};

export type CalendarEvent = {
  id: string;
  title: string;
  category: string;
  date: string;
  endDate: string;
  startTime: string;
  endTime: string;
  status: string;
  location: string;
  attendees?: string;
  organizer?: string;
  visibility?: string;
  recurrence?: string;
  linkType?: string;
  linkId?: string;
};

export type Impact = {
  id: string;
  title: string;
  value: string;
  change: string;
  note: string;
  theme: string;
  accent: string;
  breakdown: { label: string; value: string }[];
};

export type Training = {
  id: number;
  programme: string;
  owner: string;
  theme: string;
  kpiFocus: string;
  output: string;
  outcome: string;
  status: string;
  description: string;
};

export const ds = raw as unknown as {
  meta: { asOf: string; fy: string; org: string };
  user: { displayName: string; designation: string; email: string; roleLabel: string; isTest: boolean };
  projects: Project[];
  milestones: Record<string, Milestone[]>;
  directives: Directive[];
  replies: {
    id: string;
    directiveId: string;
    sender: string;
    senderOrganization: string;
    displayTime: string;
    urgency: string;
    read: boolean;
    sufficiency: string;
    body: string;
  }[];
  engagements: Engagement[];
  policy: PolicyItem[];
  impacts: Impact[];
  trainings: Training[];
  ops: { cases: CaseRecord[]; hr: HrRecord[]; assets: AssetRecord[]; procurement: Procurement[] };
  calendar: CalendarEvent[];
  notifications: { id: string; title: string; body: string; severity: string; readAt: string | null; createdAt: string }[];
  meetingMinutes: { id: string; projectId: number; title: string; date: string; venue: string; chairedBy: string }[];
};

/* ---------- time ---------- */
export const TODAY = new Date(2026, 11, 1); // Tue 1 Dec 2026 — the portal's demo clock

const MONTHS: Record<string, number> = {
  Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Sept: 8, Oct: 9, Nov: 10, Dec: 11,
};

/** Parse both "20 Oct 2026" and "2026-10-20" into a local-midnight date. */
export function parseDate(s: string | null | undefined): Date | null {
  if (!s) return null;
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (iso) return new Date(+iso[1], +iso[2] - 1, +iso[3]);
  const m = /(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/.exec(s);
  if (m) return new Date(+m[3], MONTHS[m[2].slice(0, 4).replace("Sept", "Sep")] ?? MONTHS[m[2].slice(0, 3)] ?? 0, +m[1]);
  return null;
}

export const daysFrom = (a: Date, b: Date) => Math.round((a.getTime() - b.getTime()) / 86_400_000);
export const overdueDays = (s: string) => {
  const d = parseDate(s);
  return d ? daysFrom(TODAY, d) : 0;
};
export const ageDays = (s: string) => {
  const d = parseDate(s);
  return d ? -daysFrom(TODAY, d) : 0;
};

/* ---------- formatting ---------- */
export const rs = (n: number, digits = 1) => `Rs ${(n / 1e9).toFixed(digits)}bn`;
export const rsShort = (n: number) => (n >= 1e9 ? `Rs ${(n / 1e9).toFixed(1)}bn` : `Rs ${Math.round(n / 1e6)}m`);
export const pct = (n: number, d = 0) => `${n.toFixed(d)}%`;

/* ---------- portfolio analytics ---------- */
const sum = <T,>(xs: T[], f: (x: T) => number) => xs.reduce((s, x) => s + f(x), 0);

export const portfolio = (() => {
  const p = ds.projects;
  const allocation = sum(p, (x) => x.allocation);
  const release = sum(p, (x) => x.release);
  const expenditure = sum(p, (x) => x.expenditure);
  const approved = sum(p, (x) => x.approvedCost);
  const revised = sum(p, (x) => x.revisedCost);

  const categories = (["PSDP", "Non-PSDP", "PM Directives"] as const).map((key) => {
    const rows = p.filter((x) => x.budgetCategory === key);
    const alloc = sum(rows, (x) => x.allocation);
    return {
      key,
      projects: rows.length,
      allocation: alloc,
      share: (alloc / allocation) * 100,
      release: sum(rows, (x) => x.release),
      expenditure: sum(rows, (x) => x.expenditure),
    };
  });

  const organizations = [...new Set(p.map((x) => x.organization))].map((org) => {
    const rows = p.filter((x) => x.organization === org);
    return { org, count: rows.length, allocation: sum(rows, (x) => x.allocation) };
  });

  /* cumulative fiscal curve: release and spend by quarter, vs straight-line plan */
  const quarters = [0, 1, 2, 3].map((i) => ({
    q: ["Q1", "Q2", "Q3", "Q4"][i],
    release: sum(p, (x) => x.releaseQuarters[i]),
    expenditure: sum(p, (x) => x.expenditureQuarters[i]),
    plan: (allocation / 4) * (i + 1),
  }));

  const releaseRate = (release / allocation) * 100;
  const burnRate = (expenditure / release) * 100;
  const utilization = (expenditure / allocation) * 100;

  /* cost overrun vs approved */
  const overruns = p
    .filter((x) => x.revisedCost > x.approvedCost)
    .map((x) => ({ name: x.name, delta: x.revisedCost - x.approvedCost, pct: ((x.revisedCost - x.approvedCost) / x.approvedCost) * 100 }));

  return {
    allocation, release, expenditure, approved, revised,
    releaseRate, burnRate, utilization,
    categories, organizations, quarters, overruns,
    count: p.length,
    priority: p.filter((x) => x.priority).length,
    attention: p.filter((x) => x.attentionRequired).length,
    offTrack: p.filter((x) => x.status !== "On Track").length,
    atRisk: p.filter((x) => x.physicalProgress - x.financialProgress < 0 || x.attentionRequired).length,
    overrunsTotal: p.filter((x) => x.revisedCost > x.approvedCost).reduce((acc, x) => acc + (x.revisedCost - x.approvedCost), 0),
    unspent: allocation - expenditure,
  };
})();

/** Milestone-level slippage across the whole portfolio. */
/** Milestone population — the denominator behind every "x of y" claim. */
export const milestoneStats = (() => {
  const all = Object.values(ds.milestones).flat();
  const completed = all.filter((m) => m.status === "Completed").length;
  const inProgress = all.filter((m) => m.status === "In Progress").length;
  return { total: all.length, completed, inProgress, delayed: all.filter((m) => m.status === "Delayed").length };
})();

export const slippage = (() => {
  const out: { project: string; org: string; title: string; planned: string; status: string; late: number }[] = [];
  for (const p of ds.projects) {
    for (const m of ds.milestones[String(p.id)] ?? []) {
      if (m.status === "Completed") continue;
      const planned = parseDate(m.plannedDate);
      const late = planned ? daysFrom(TODAY, planned) : 0;
      if (late > 0) out.push({ project: p.name, org: p.organization, title: m.title, planned: m.plannedDate, status: m.status, late });
    }
  }
  return out.sort((a, b) => b.late - a.late);
})();

/* ---------- directives ---------- */
export const directives = (() => {
  const rows = ds.directives;
  const overdue = rows.filter((x) => x.status === "Overdue");
  const onTrack = rows.filter((x) => x.status === "On Track");
  const completed = rows.filter((x) => x.status === "Completed");
  const bySource = Object.entries(
    rows.reduce<Record<string, number>>((a, x) => ((a[x.sourceType] = (a[x.sourceType] ?? 0) + 1), a), {}),
  ).sort((a, b) => b[1] - a[1]);
  const oldest = [...overdue].sort((a, b) => overdueDays(b.deadline) - overdueDays(a.deadline));
  const unreadReplies = ds.replies.filter((r) => !r.read);
  return { rows, overdue, onTrack, completed, bySource, oldest, unreadReplies, total: rows.length };
})();

/* ---------- engagements ---------- */
export const engagements = (() => {
  const rows = ds.engagements;
  const stages = ["Initial Engagement", "MoU / LoI", "Due Diligence", "Negotiation & Approvals", "Contract Signing", "Implementation", "Review"];
  const funnel = stages.map((s) => ({ stage: s, count: rows.filter((r) => r.stage === s).length }));
  const attention = rows.filter((r) => r.ministerAttentionRequired);
  const blocked = rows.filter((r) => r.status === "Blocked" || r.status === "On Pause");
  return {
    rows, funnel, attention, blocked,
    active: rows.filter((r) => r.status === "Active").length,
    total: rows.length,
    intl: rows.filter((r) => r.localIntl === "International").length,
  };
})();

/* ---------- policy ---------- */
export const policy = (() => {
  const rows = ds.policy;
  const stages = ["Drafting", "Stakeholder Consultation", "Legal Vetting", "Inter-Ministerial Consultation", "Approval", "Legislative / Notification", "Implementation / Review"];
  const pipeline = stages.map((s) => ({ stage: s, count: rows.filter((r) => r.stage === s).length }));
  const overdue = rows.filter((r) => overdueDays(r.targetDate) > 0);
  const delayed = rows.filter((r) => r.status === "Delayed");
  return { rows, pipeline, overdue, delayed, action: rows.filter((r) => overdueDays(r.targetDate) > 0 && r.status !== "Active") .length || overdue.length };
})();

/* ---------- operations ---------- */
export const operations = (() => {
  const { cases, procurement, hr, assets } = ds.ops;
  const open = cases.filter((c) => c.status !== "Closed");
  const overdue = open.filter((c) => overdueDays(c.dueDate) > 0);
  const awaiting = open.filter((c) => c.status === "Awaiting approval");
  const procValue = sum(procurement, (p) => p.amount);
  const procOverdue = procurement.filter((p) => p.status !== "Received" && overdueDays(p.dueDate) > 0);
  const expiring = procurement.filter((p) => {
    if (!p.contractEnd) return false
    const daysLeft = -overdueDays(p.contractEnd)
    return daysLeft >= 0 && daysLeft <= 30
  });
  const assetsAttention = assets.filter((a) => a.status === "Under repair" || a.status === "Available");
  const vacancies = hr.filter((h) => h.status === "Vacant");
  return { cases, open, overdue, awaiting, procurement, procValue, procOverdue, expiring, assets, assetsAttention, hr, vacancies };
})();

/* ---------- calendar: today's ministerial day ---------- */
export const todayAgenda = (() => {
  const rows = ds.calendar
    .filter((c) => c.date === "2026-12-01")
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  const busyMinutes = rows.reduce((s, c) => {
    const [h1, m1] = c.startTime.split(":").map(Number);
    const [h2, m2] = c.endTime.split(":").map(Number);
    return s + (h2 * 60 + m2 - (h1 * 60 + m1));
  }, 0);
  const next = rows.find((c) => c.startTime >= "09:30") ?? rows[0];
  return { rows, busyMinutes, next, upcoming: rows.filter((c) => c.startTime > "09:30") };
})();

export const weekAhead = (() => {
  const out: { date: Date; label: string; count: number; decisions: number; reviews: number }[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(2026, 11, 1 + i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const rows = ds.calendar.filter((c) => c.date === iso);
    out.push({
      date: d,
      label: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()],
      count: rows.length,
      decisions: rows.filter((c) => c.category === "Review" || c.category === "Meeting").length,
      reviews: rows.filter((c) => c.category === "Briefing").length,
    });
  }
  return out;
})();

/* ---------- consolidated "needs you" queue ---------- */
export type ActionKind = "decision" | "directive" | "escalation" | "deadline" | "external";

export const decisionQueue = (() => {
  const items: {
    id: string;
    kind: ActionKind;
    title: string;
    detail: string;
    owner: string;
    age: number | null;
    due: string | null;
    severity: 1 | 2 | 3 | 4;
    href: string;
    meta?: string;
  }[] = [];

  for (const p of ds.projects.filter((x) => x.attentionRequired)) {
    items.push({
      id: `prj-${p.id}`,
      kind: "escalation",
      title: p.name,
      detail: p.attentionIssue ?? "Intervention requested by the delivery team",
      owner: p.projectDirector,
      age: overdueDays(p.nextMilestoneDate) > 0 ? overdueDays(p.nextMilestoneDate) : null,
      due: p.nextMilestoneDate,
      severity: 3,
      href: "#portfolio",
      meta: p.organization,
    });
  }
  for (const d of directives.oldest.slice(0, 4)) {
    items.push({
      id: d.id,
      kind: "directive",
      title: d.directive.replace(/^TEST\s*[—-]\s*/i, ""),
      detail: d.sourceType,
      owner: d.assignedTo,
      age: overdueDays(d.deadline),
      due: d.deadline,
      severity: overdueDays(d.deadline) > 30 ? 4 : 3,
      href: "#oversight",
      meta: d.organization,
    });
  }
  for (const p of policy.overdue.filter((x) => x.priority === "High").slice(0, 2)) {
    items.push({
      id: p.id,
      kind: "decision",
      title: p.title,
      detail: p.nextAction,
      owner: p.owner,
      age: overdueDays(p.targetDate),
      due: p.targetDate,
      severity: 4,
      href: "#policy",
      meta: p.approvalForum,
    });
  }
  for (const e of engagements.attention.slice(0, 2)) {
    items.push({
      id: `eng-${e.id}`,
      kind: "external",
      title: e.name,
      detail: e.ministerAttentionReason,
      owner: e.assignedTo,
      age: ageDays(e.dateIdentified),
      due: e.nextFollowUp,
      severity: 2,
      href: "#external",
      meta: e.localIntl,
    });
  }

  const bySeverity = items.sort((a, b) => b.severity - a.severity || (b.age ?? 0) - (a.age ?? 0));
  return {
    items: bySeverity,
    counts: {
      decision: items.filter((i) => i.kind === "decision").length,
      directive: items.filter((i) => i.kind === "directive").length,
      escalation: items.filter((i) => i.kind === "escalation").length,
      external: items.filter((i) => i.kind === "external").length,
      deadline: 0,
    },
    unread: ds.notifications.filter((n) => !n.readAt).length,
  };
})();

/* ---------- executive scoreline ---------- */
export const scoreline = (() => {
  const p = ds.projects;
  const avgPhysical = sum(p, (x) => x.physicalProgress) / p.length;
  const avgFinancial = sum(p, (x) => x.financialProgress) / p.length;
  const deliveryGap = avgPhysical - avgFinancial;
  return {
    avgPhysical,
    avgFinancial,
    deliveryGap,
    releaseRate: portfolio.releaseRate,
    burnRate: portfolio.burnRate,
    dirsOverdue: directives.overdue.length,
    dirsTotal: directives.rows.length,
    dirsOnSchedule: ((directives.rows.length - directives.overdue.length) / directives.rows.length) * 100,
    policyAtRisk: policy.overdue.length,
    engAtRisk: engagements.blocked.length + engagements.attention.length,
    opsOverdue: operations.overdue.length,
  };
})();

/* ---------- chart series ---------- */
export const categoryBars = portfolio.categories.map((c) => ({
  key: c.key,
  short: c.key === "PM Directives" ? "PM Directives" : c.key,
  projects: c.projects,
  allocation: c.allocation / 1e9,
  share: c.share,
  release: c.release / 1e9,
  expenditure: c.expenditure / 1e9,
}));

export const orgBars = portfolio.organizations.map((o) => ({
  org: o.org,
  count: o.count,
  allocation: o.allocation / 1e9,
}));

export const quarterSeries = portfolio.quarters.map((q, i) => ({
  name: `Q${i + 1}`,
  plan: +(q.plan / 1e9).toFixed(2),
  release: +(q.release / 1e9).toFixed(2),
  spend: +(q.expenditure / 1e9).toFixed(2),
}));

export const funnelSeries = engagements.funnel.filter((f) => f.count > 0);

/* ---------- narrative: one sentence a minister can act on ---------- */
export const executiveBrief = (() => {
  const worstSlip = slippage[0]
  const oldest = directives.oldest[0]
  const pendingPolicy = policy.rows.filter((r) => r.stage === "Approval" || r.status === "Delayed")
  const parts: string[] = []

  parts.push(
    `${decisionQueue.items.length} decisions are on your desk, the most serious of which is ${policy.rows.find((r) => r.stage === "Approval")?.title ?? "the policy package"}`,
  )
  parts.push(
    `Rs ${(portfolio.unspent / 1e9).toFixed(1)}bn of the Rs ${(portfolio.allocation / 1e9).toFixed(1)}bn envelope is unspent with four months of the fiscal year to go`,
  )
  parts.push(
    `delivery is ${slippage.length} milestones behind, worst ${cleanLabel(worstSlip?.project ?? "")} at ${worstSlip?.late ?? 0} days`,
  )

  return {
    sentence: parts.join("; ") + ".",
    escalatedPolicy: pendingPolicy.length,
    oldestDirective: oldest ? { owner: oldest.assignedTo, days: overdueDays(oldest.deadline), text: oldest.directive } : null,
  }
})()

function cleanLabel(s: string) {
  return s.replace(/^TEST\s*[—-]\s*/i, "")
}
