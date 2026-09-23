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

export function SeoOpportunities() {
  const [data, setData] = useState("");
  const [focus, setFocus] = useState("");
  const [busy, setBusy] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [items, setItems] = useState<SeoOpportunity[]>([]);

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
