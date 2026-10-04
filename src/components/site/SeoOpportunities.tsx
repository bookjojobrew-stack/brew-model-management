import { useState } from "react";
import { toast } from "sonner";
import { fieldClass, btnClass } from "@/components/site/DashboardShell";
import { analyzeSeoOpportunities, type SeoOpportunity } from "@/lib/seo-ai.functions";

const TYPE_LABEL: Record<SeoOpportunity["type"], string> = {
  quick_win: "Quick win",
  content_gap: "Content gap",
  ctr_fix: "Click-through fix",
  ranking_push: "Ranking push",
  technical: "Technical",
  local_seo: "Local SEO",
};

const PRELOADED_DATA = `Query / Page, Clicks, Impressions, CTR, Position
https://www.brewmodels.com/, 21, 83, 25.3%, 2.3
https://www.brewmodels.com/about, 6, 71, 8.5%, 4.0
https://www.brewmodels.com/modelling-agency-johannesburg, 0, 2, 0.0%, 4.5
model agencies in ghana, 0, 1, 0.0%, 5.0
modelling gigs, 0, 1, 0.0%, 1.0
canada modeling, 1, 1, 100.0%, 1.0`;

const PRELOADED_SUMMARY =
  "Search Console, 4 Sep to 1 Oct 2026: 27 clicks from 156 impressions, average position 3.1. The homepage converts well; the About page and new city pages are the biggest opportunities.";

const PRELOADED_ITEMS: SeoOpportunity[] = [
  { title: "Rewrite the About page title and snippet", type: "ctr_fix", priority: "high", queries: [], page: "/about", evidence: "71 impressions at position 4.0 but only 6 clicks (8.5% CTR versus 25.3% on the homepage).", action: "Lead the title with agency credentials and cities, and make the description about discovery, bookings and free applications." },
  { title: "Push \"model agencies in Ghana\" into the top 3", type: "ranking_push", priority: "high", queries: ["model agencies in ghana"], page: "/modeling-agency-ghana", evidence: "Ranking at position 5.0 for the most valuable unbranded West African booking phrase.", action: "Add client campaign names, Accra details and links to booked Ghanaian models near the top of the Ghana page." },
  { title: "Build on \"modelling gigs\"", type: "content_gap", priority: "high", queries: ["modelling gigs"], page: "/how-to-become-a-model", evidence: "Already at position 1.0 for gig discovery searches.", action: "Add a guide section on how Brew secures editorial and international gigs, call times and bookings." },
  { title: "Strengthen the South Africa city pages", type: "local_seo", priority: "medium", queries: [], page: "/modelling-agency-johannesburg", evidence: "Johannesburg already appears at position 4.5; Cape Town is still being crawled.", action: "Add neighbourhood references (Sandton, Rosebank, Camps Bay, V&A Waterfront) and link local model profiles." },
  { title: "Answer international placement searches", type: "content_gap", priority: "medium", queries: ["canada modeling"], page: null, evidence: "100% CTR at position 1.0 on an international query.", action: "Mention international placements and mother-agency partnerships for models working abroad." },
];

export function SeoOpportunities() {
  const [data, setData] = useState(PRELOADED_DATA);
  const [focus, setFocus] = useState("");
  const [busy, setBusy] = useState(false);
  const [summary, setSummary] = useState<string | null>(PRELOADED_SUMMARY);
  const [items, setItems] = useState<SeoOpportunity[]>(PRELOADED_ITEMS);

  async function onFile(file: File) {
    if (file.size > 2_000_000) { toast.error("File is too large (max 2MB)."); return; }
    const text = await file.text();
    setData(text.slice(0, 40000));
    if (text.length > 40000) toast.message("Only the first 40,000 characters were loaded.");
  }

  async function run() {
    if (data.trim().length < 20) { toast.error("Paste your Search Console data first."); return; }
    setBusy(true);
    try {
      const res = await analyzeSeoOpportunities({ data: { data: data.trim(), focus: focus.trim() || null } });
      if (!res.ok) { toast.error(res.message); return; }
      setSummary(res.summary);
      setItems(res.opportunities);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "The analysis failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        In Search Console, open Performance, choose Queries or Pages, click Export and download a CSV. Upload it here or paste the rows below.
      </p>
      <input type="file" accept=".csv,.tsv,.txt" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} className="block text-sm" />
      <textarea
        value={data}
        onChange={(e) => setData(e.target.value)}
        rows={8}
        placeholder="Query, Clicks, Impressions, CTR, Position&#10;modeling agency ghana, 12, 840, 1.4%, 8.2"
        className="w-full border border-border bg-background p-3 font-mono text-xs outline-none focus:border-foreground"
      />
      <input value={focus} onChange={(e) => setFocus(e.target.value)} placeholder="Optional focus, e.g. Johannesburg bookings" className={fieldClass} />
      <button type="button" onClick={run} disabled={busy} className={btnClass}>
        {busy ? "Analysing, this can take a minute..." : "Find SEO opportunities"}
      </button>

      {summary && (
        <div className="space-y-4 border-t border-border pt-4">
          <p className="text-sm">{summary}</p>
          <ol className="space-y-3">
            {items.map((o, i) => (
              <li key={i} className="border border-border p-4">
                <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  <span className={o.priority === "high" ? "text-foreground" : ""}>{o.priority} priority</span>
                  <span>·</span>
                  <span>{TYPE_LABEL[o.type]}</span>
                </div>
                <h4 className="mt-1 font-medium">{o.title}</h4>
                {(o.queries.length > 0 || o.page) && (
                  <p className="mt-1 break-words text-xs text-muted-foreground">
                    {o.queries.join(", ")}
                    {o.page ? ` ${o.queries.length ? "· " : ""}${o.page}` : ""}
                  </p>
                )}
                <p className="mt-2 text-sm text-muted-foreground">{o.evidence}</p>
                <p className="mt-2 text-sm">{o.action}</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
