import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useServerFn } from "@tanstack/react-start";
import { notifyScoutApproved } from "@/lib/notifications.functions";
import { ScoutContracts } from "@/components/site/ModelContracts";
import { Empty, fieldClass } from "@/components/site/DashboardShell";

const STATUSES = ["new", "contacted", "approved", "rejected"];

export function ScoutApplications() {
  const qc = useQueryClient();
  const { data = [], isLoading } = useQuery({
    queryKey: ["scout_applications"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("scout_applications")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const sendApproval = useServerFn(notifyScoutApproved);
  const setStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("scout_applications").update({ status }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    qc.invalidateQueries({ queryKey: ["scout_applications"] });
    if (status === "approved") {
      const res = await sendApproval({ data: { scout_id: id } }).catch(() => ({ sent: false }));
      if (res.sent) toast.success("Approval email with login link sent to the scout.");
      else toast.error("Approved, but the email couldn't be sent yet.");
    }
  };
  const remove = async (id: string) => {
    if (!confirm("Delete this scout application?")) return;
    const { error } = await supabase.from("scout_applications").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    qc.invalidateQueries({ queryKey: ["scout_applications"] });
  };

  if (isLoading) return <Empty>Loading…</Empty>;
  if (data.length === 0) return <Empty>No scout applications yet.</Empty>;

  return (
    <div className="space-y-3">
      {data.map((s) => (
        <div key={s.id} className="border border-border p-4 text-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-medium">{s.full_name}</p>
              <p className="text-muted-foreground">
                <a href={`mailto:${s.email}`} className="hover:underline">{s.email}</a>
                {s.phone ? ` · ${s.phone}` : ""}
                {s.city || s.country ? ` · ${[s.city, s.country].filter(Boolean).join(", ")}` : ""}
              </p>
              {s.instagram && (
                <a href={s.instagram} target="_blank" rel="noreferrer" className="underline">
                  Instagram
                </a>
              )}
            </div>
            <div className="flex items-center gap-2">
              <select
                value={s.status}
                onChange={(e) => setStatus(s.id, e.target.value)}
                className={fieldClass}
                aria-label="Status"
              >
                {STATUSES.map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
              <button type="button" onClick={() => remove(s.id)} className="brew-eyebrow underline">
                Delete
              </button>
            </div>
          </div>
          {s.experience && <p className="mt-3"><span className="text-muted-foreground">Experience: </span>{s.experience}</p>}
          {s.about && <p className="mt-2"><span className="text-muted-foreground">About: </span>{s.about}</p>}
          <p className="mt-2 text-xs text-muted-foreground">{new Date(s.created_at).toLocaleString()}</p>
          {s.status === "approved" && (
            <details className="mt-4 border-t border-border pt-3">
              <summary className="brew-eyebrow cursor-pointer">Contracts</summary>
              <div className="mt-3"><ScoutContracts scoutId={s.id} viewerRole="admin" /></div>
            </details>
          )}
        </div>
      ))}
    </div>
  );
}
