import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export type CalendarEvent = {
  id: string;
  model_id: string;
  kind: string;
  title: string | null;
  start_date: string;
  end_date: string | null;
  status: string;
  notes: string | null;
};

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function iso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function monthLabel(year: number, month: number) {
  return new Date(year, month, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function eventsOnDay(events: CalendarEvent[], day: string) {
  return events.filter((e) => day >= e.start_date && day <= (e.end_date ?? e.start_date));
}

const inputClass =
  "h-11 w-full border border-border bg-background px-3 text-sm outline-none focus:border-foreground";

export function ShootCalendar({
  modelId,
  viewerRole,
  emptyLabel = "No dates in the calendar yet.",
}: {
  modelId: string;
  viewerRole: "model" | "admin";
  emptyLabel?: string;
}) {
  const qc = useQueryClient();
  const today = new Date();
  const [cursor, setCursor] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [selected, setSelected] = useState<string>(iso(today));
  const [busy, setBusy] = useState(false);

  const { data: events = [], isLoading } = useQuery({
    queryKey: ["model-calendar", modelId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("model_calendar_events")
        .select("id, model_id, kind, title, start_date, end_date, status, notes")
        .eq("model_id", modelId)
        .order("start_date", { ascending: true });
      if (error) throw error;
      return (data ?? []) as CalendarEvent[];
    },
  });

  const refresh = () => qc.invalidateQueries({ queryKey: ["model-calendar", modelId] });

  const grid = useMemo(() => {
    const first = new Date(cursor.year, cursor.month, 1);
    const startOffset = (first.getDay() + 6) % 7; // Monday-first
    const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();
    const cells: (string | null)[] = Array.from({ length: startOffset }, () => null);
    for (let d = 1; d <= daysInMonth; d += 1) cells.push(iso(new Date(cursor.year, cursor.month, d)));
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [cursor]);

  const shiftMonth = (delta: number) => {
    const next = new Date(cursor.year, cursor.month + delta, 1);
    setCursor({ year: next.getFullYear(), month: next.getMonth() });
  };

  const addEntry = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (d["end_date"] && d["end_date"] < (d["start_date"] ?? "")) {
      toast.error("The end date cannot be before the start date.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("model_calendar_events").insert({
      model_id: modelId,
      kind: d["kind"] ?? "shoot",
      title: d["title"] || null,
      start_date: d["start_date"]!,
      end_date: d["end_date"] || null,
      notes: d["notes"] || null,
      status: viewerRole === "admin" ? "confirmed" : d["kind"] === "unavailable" ? "confirmed" : "pending",
    });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(
      d["kind"] === "unavailable" ? "Dates blocked out." : viewerRole === "admin" ? "Shoot added." : "Shoot request sent to the agency.",
    );
    form.reset();
    refresh();
  };

  const setStatus = async (id: string, status: string) => {
    setBusy(true);
    const { error } = await supabase.from("model_calendar_events").update({ status }).eq("id", id);
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    refresh();
  };

  const remove = async (id: string) => {
    setBusy(true);
    const { error } = await supabase.from("model_calendar_events").delete().eq("id", id);
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    refresh();
  };

  const selectedEvents = eventsOnDay(events, selected);
  const todayIso = iso(today);
  const upcoming = events.filter((e) => (e.end_date ?? e.start_date) >= todayIso);
  const history = events.filter((e) => (e.end_date ?? e.start_date) < todayIso).reverse();

  return (
    <div className="space-y-8">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="border border-border">
          <div className="flex items-center justify-between gap-2 border-b border-border px-2 py-2">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
              className="brew-eyebrow inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2 opacity-70 hover:opacity-100"
            >
              Prev
            </button>
            <p className="brew-eyebrow truncate text-center">{monthLabel(cursor.year, cursor.month)}</p>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
              className="brew-eyebrow inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2 opacity-70 hover:opacity-100"
            >
              Next
            </button>
          </div>

          <div className="grid grid-cols-7 border-b border-border">
            {DAY_LABELS.map((d) => (
              <div key={d} className="px-2 py-2 text-center text-[10px] uppercase tracking-[0.2em] opacity-50">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {grid.map((day, i) => {
              if (!day) return <div key={`empty-${i}`} className="min-h-16 border-b border-r border-border/50" />;
              const dayEvents = eventsOnDay(events, day);
              const hasBlock = dayEvents.some((e) => e.kind === "unavailable" && e.status !== "declined");
              const hasShoot = dayEvents.some((e) => e.kind === "shoot" && e.status !== "declined");
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelected(day)}
                  className={cn(
                    "min-h-16 border-b border-r border-border/50 p-2 text-left transition-colors hover:bg-muted",
                    selected === day && "bg-foreground text-background hover:bg-foreground",
                  )}
                >
                  <span className={cn("text-xs", day === todayIso && "underline underline-offset-4")}>
                    {Number(day.slice(8))}
                  </span>
                  <span className="mt-2 flex gap-1">
                    {hasShoot ? <span className="h-1.5 w-1.5 rounded-full bg-current" /> : null}
                    {hasBlock ? <span className="h-1.5 w-4 bg-current opacity-50" /> : null}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-5 px-4 py-3 text-[10px] uppercase tracking-[0.2em] opacity-60">
            <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-foreground" /> Shoot</span>
            <span className="flex items-center gap-2"><span className="h-1.5 w-4 bg-foreground opacity-50" /> Unavailable</span>
          </div>
        </div>

        <div className="space-y-6">
          <div className="border border-border p-5">
            <p className="brew-eyebrow opacity-60">{selected}</p>
            {isLoading ? (
              <p className="mt-3 text-sm text-muted-foreground">Loading…</p>
            ) : selectedEvents.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">Nothing scheduled on this day.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {selectedEvents.map((e) => (
                  <li key={e.id} className="border-t border-border pt-3 text-sm">
                    <p className="font-medium">
                      {e.kind === "unavailable" ? "Unavailable" : e.title || "Shoot"}
                    </p>
                    <p className="text-xs uppercase tracking-[0.15em] opacity-60">{e.status}</p>
                    {e.notes ? <p className="mt-1 text-xs text-muted-foreground">{e.notes}</p> : null}
                    <div className="mt-2 flex flex-wrap gap-3 text-[10px] uppercase tracking-[0.2em]">
                      {viewerRole === "admin" && e.status !== "confirmed" ? (
                        <button type="button" disabled={busy} onClick={() => setStatus(e.id, "confirmed")} className="underline underline-offset-4">
                          Confirm
                        </button>
                      ) : null}
                      {viewerRole === "admin" && e.status !== "declined" ? (
                        <button type="button" disabled={busy} onClick={() => setStatus(e.id, "declined")} className="underline underline-offset-4">
                          Decline
                        </button>
                      ) : null}
                      <button type="button" disabled={busy} onClick={() => remove(e.id)} className="underline underline-offset-4 opacity-70">
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <form onSubmit={addEntry} className="space-y-3 border border-border p-5">
            <p className="brew-eyebrow opacity-60">Add to calendar</p>
            <select name="kind" aria-label="Entry type" className={inputClass} defaultValue="shoot">
              <option value="shoot">{viewerRole === "admin" ? "Shoot" : "Request a shoot date"}</option>
              <option value="unavailable">Block out, unavailable</option>
            </select>
            <input name="title" placeholder="Title / client (optional)" aria-label="Title" className={inputClass} />
            <input name="start_date" type="date" required defaultValue={selected} aria-label="Start date" className={inputClass} />
            <input name="end_date" type="date" aria-label="End date (optional)" className={inputClass} />
            <textarea
              name="notes"
              rows={3}
              placeholder="Notes (optional)"
              aria-label="Notes"
              className="w-full border border-border bg-background p-3 text-sm outline-none focus:border-foreground"
            />
            <button
              type="submit"
              disabled={busy}
              className="h-11 w-full border border-foreground bg-foreground px-6 text-xs uppercase tracking-[0.2em] text-background transition-opacity hover:opacity-80 disabled:opacity-50"
            >
              {busy ? "Saving…" : "Save date"}
            </button>
          </form>
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <p className="brew-eyebrow opacity-60">Upcoming</p>
          {upcoming.length === 0 ? (
            <p className="mt-3 border border-dashed border-border p-5 text-sm text-muted-foreground">{emptyLabel}</p>
          ) : (
            <ul className="mt-3 divide-y divide-border border border-border">
              {upcoming.map((e) => (
                <li key={e.id} className="flex items-start justify-between gap-4 p-4 text-sm">
                  <span>
                    <span className="block">{e.start_date}{e.end_date && e.end_date !== e.start_date ? ` → ${e.end_date}` : ""}</span>
                    <span className="text-xs text-muted-foreground">
                      {e.kind === "unavailable" ? "Unavailable" : e.title || "Shoot"}
                    </span>
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.2em] opacity-60">{e.status}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <p className="brew-eyebrow opacity-60">Shoot history</p>
          {history.length === 0 ? (
            <p className="mt-3 border border-dashed border-border p-5 text-sm text-muted-foreground">No past dates yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-border border border-border">
              {history.map((e) => (
                <li key={e.id} className="flex items-start justify-between gap-4 p-4 text-sm">
                  <span>
                    <span className="block">{e.start_date}{e.end_date && e.end_date !== e.start_date ? ` → ${e.end_date}` : ""}</span>
                    <span className="text-xs text-muted-foreground">
                      {e.kind === "unavailable" ? "Unavailable" : e.title || "Shoot"}
                    </span>
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.2em] opacity-60">{e.status}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
