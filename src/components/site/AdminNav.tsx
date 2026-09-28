import { useState } from "react";
import {
  Users,
  FileText,
  Briefcase,
  CalendarCheck,
  Images,
  Wallet,
  BarChart3,
  Settings,
  LayoutGrid,
  MoreHorizontal,
  ChevronLeft,
  type LucideIcon,
} from "lucide-react";

export type AdminView =
  | "hub"
  | "models"
  | "applications"
  | "jobs"
  | "castings"
  | "portfolio"
  | "payments"
  | "analytics"
  | "settings";

export const ADMIN_VIEWS: AdminView[] = [
  "hub",
  "models",
  "applications",
  "jobs",
  "castings",
  "portfolio",
  "payments",
  "analytics",
  "settings",
];

export type AdminSection = {
  view: AdminView;
  title: string;
  description: string;
  icon: LucideIcon;
};

export const ADMIN_SECTIONS: AdminSection[] = [
  { view: "models", title: "Models", description: "Roster, profiles, measurements and calendars", icon: Users },
  { view: "applications", title: "Model applications", description: "New applicants and approvals", icon: FileText },
  { view: "jobs", title: "Jobs & bookings", description: "Client enquiries and confirmed jobs", icon: Briefcase },
  { view: "castings", title: "Castings", description: "Shoot requests awaiting confirmation", icon: CalendarCheck },
  { view: "portfolio", title: "Portfolio", description: "Model galleries and Our Work projects", icon: Images },
  { view: "payments", title: "Payments", description: "Payouts, records and bank details", icon: Wallet },
  { view: "analytics", title: "Analytics", description: "Agency numbers and search opportunities", icon: BarChart3 },
  { view: "settings", title: "Settings", description: "Registrations and linked accounts", icon: Settings },
];

export function sectionTitle(view: AdminView) {
  if (view === "hub") return "Admin Dashboard";
  return ADMIN_SECTIONS.find((s) => s.view === view)?.title ?? "Admin Dashboard";
}

/** Large tap-friendly cards that act as the dashboard's main navigation. */
export function AdminHubCards({
  counts,
  onOpen,
}: {
  counts: Partial<Record<AdminView, number>>;
  onOpen: (view: AdminView) => void;
}) {
  return (
    <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
      {ADMIN_SECTIONS.map((s) => {
        const Icon = s.icon;
        const count = counts[s.view];
        return (
          <button
            key={s.view}
            type="button"
            onClick={() => onOpen(s.view)}
            className="group grid min-h-[132px] grid-cols-[auto_minmax(0,1fr)] items-start gap-4 bg-background p-5 text-left transition-colors hover:bg-foreground hover:text-background"
          >
            <Icon className="mt-1 h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="min-w-0">
              <span className="flex items-center gap-2">
                <span className="truncate text-sm uppercase tracking-[0.18em]">{s.title}</span>
                {count ? (
                  <span className="shrink-0 bg-foreground px-2 py-0.5 text-[10px] tracking-[0.2em] text-background group-hover:bg-background group-hover:text-foreground">
                    {count}
                  </span>
                ) : null}
              </span>
              <span className="mt-2 block text-xs leading-relaxed text-muted-foreground group-hover:text-background/70">
                {s.description}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Breadcrumb style header shown above every section view. */
export function AdminBreadcrumb({ view, onHome }: { view: AdminView; onHome: () => void }) {
  if (view === "hub") return null;
  return (
    <button
      type="button"
      onClick={onHome}
      className="mb-6 inline-flex min-h-[44px] items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground"
    >
      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      Dashboard / {sectionTitle(view)}
    </button>
  );
}

const PRIMARY: { view: AdminView; label: string; icon: LucideIcon }[] = [
  { view: "hub", label: "Home", icon: LayoutGrid },
  { view: "models", label: "Models", icon: Users },
  { view: "applications", label: "Apps", icon: FileText },
  { view: "jobs", label: "Jobs", icon: Briefcase },
];

const MORE: AdminView[] = ["castings", "portfolio", "payments", "analytics", "settings"];

/** Fixed bottom bar on phones, inline tab row on desktop. */
export function AdminNav({
  view,
  onOpen,
  counts,
}: {
  view: AdminView;
  onOpen: (v: AdminView) => void;
  counts: Partial<Record<AdminView, number>>;
}) {
  const [moreOpen, setMoreOpen] = useState(false);
  const go = (v: AdminView) => {
    setMoreOpen(false);
    onOpen(v);
  };

  return (
    <>
      <nav className="mb-8 hidden flex-wrap gap-x-6 gap-y-2 border-b border-border pb-4 md:flex">
        <button
          type="button"
          onClick={() => go("hub")}
          className={`min-h-[36px] text-xs uppercase tracking-[0.2em] ${view === "hub" ? "underline underline-offset-4" : "text-muted-foreground hover:text-foreground"}`}
        >
          Dashboard
        </button>
        {ADMIN_SECTIONS.map((s) => (
          <button
            key={s.view}
            type="button"
            onClick={() => go(s.view)}
            className={`min-h-[36px] text-xs uppercase tracking-[0.2em] ${view === s.view ? "underline underline-offset-4" : "text-muted-foreground hover:text-foreground"}`}
          >
            {s.title}
            {counts[s.view] ? ` (${counts[s.view]})` : ""}
          </button>
        ))}
      </nav>

      {moreOpen ? (
        <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-label="More admin sections">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMoreOpen(false)}
            className="absolute inset-0 bg-foreground/40"
          />
          <div className="absolute inset-x-0 bottom-[64px] border-t border-border bg-background pb-2">
            {MORE.map((v) => {
              const s = ADMIN_SECTIONS.find((x) => x.view === v)!;
              const Icon = s.icon;
              return (
                <button
                  key={v}
                  type="button"
                  onClick={() => go(v)}
                  className="flex min-h-[52px] w-full items-center gap-3 border-b border-border px-5 text-left text-sm"
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{s.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 border-t border-border bg-background md:hidden">
        {PRIMARY.map((item) => {
          const Icon = item.icon;
          const active = view === item.view;
          const count = counts[item.view];
          return (
            <button
              key={item.view}
              type="button"
              onClick={() => go(item.view)}
              className={`flex min-h-[64px] flex-col items-center justify-center gap-1 text-[10px] uppercase tracking-[0.15em] ${active ? "text-foreground" : "text-muted-foreground"}`}
            >
              <span className="relative">
                <Icon className="h-5 w-5" aria-hidden="true" />
                {count ? (
                  <span className="absolute -right-3 -top-2 bg-foreground px-1 text-[9px] text-background">{count}</span>
                ) : null}
              </span>
              {item.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMoreOpen((o) => !o)}
          className={`flex min-h-[64px] flex-col items-center justify-center gap-1 text-[10px] uppercase tracking-[0.15em] ${MORE.includes(view) ? "text-foreground" : "text-muted-foreground"}`}
        >
          <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
          More
        </button>
      </div>
    </>
  );
}
