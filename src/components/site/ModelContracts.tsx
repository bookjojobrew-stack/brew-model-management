import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Empty } from "@/components/site/DashboardShell";

type Contract = {
  id: string;
  title: string;
  body: string;
  status: string;
  signed_name: string | null;
  signed_at: string | null;
  created_at: string;
};

const input = "w-full border border-border bg-background px-3 py-2 text-sm";
const btn = "min-h-[44px] border border-foreground px-4 text-xs uppercase tracking-[0.2em] hover:bg-foreground hover:text-background disabled:opacity-50";

type Owner = "model" | "scout";
const TABLE = { model: "model_contracts", scout: "scout_contracts" } as const;
const SIGN_RPC = { model: "sign_model_contract", scout: "sign_scout_contract" } as const;

export function ScoutContracts({ scoutId, viewerRole }: { scoutId: string; viewerRole: "admin" | "scout" }) {
  return <ModelContracts modelId={scoutId} owner="scout" viewerRole={viewerRole === "admin" ? "admin" : "model"} />;
}

export function ModelContracts({ modelId, viewerRole, owner = "model" }: { modelId: string; viewerRole: "admin" | "model"; owner?: Owner }) {
  const qc = useQueryClient();
  const key = [`${owner}-contracts`, modelId];
  const { data = [] } = useQuery({
    queryKey: key,
    queryFn: async () => {
      const cols = "id, title, body, status, signed_name, signed_at, created_at";
      const { data, error } = owner === "scout"
        ? await supabase.from("scout_contracts").select(cols).eq("scout_id", modelId)
            .order("created_at", { ascending: false })
        : await supabase.from("model_contracts").select(cols).eq("model_id", modelId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Contract[];
    },
  });
  const refresh = () => qc.invalidateQueries({ queryKey: key });

  const [title, setTitle] = useState(owner === "scout" ? "Scout Agreement" : "Model Representation Agreement");
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);

  async function create(): Promise<void> {
    if (!title.trim() || !body.trim()) { toast.error("Add a title and the contract text."); return; }
    setSaving(true);
    const { error } = owner === "scout"
      ? await supabase.from("scout_contracts").insert({ scout_id: modelId, title: title.trim(), body: body.trim() })
      : await supabase.from("model_contracts").insert({ model_id: modelId, title: title.trim(), body: body.trim() });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    setBody("");
    toast.success(`Contract sent to the ${owner}'s portal.`);
    refresh();
  }

  async function remove(id: string): Promise<void> {
    if (!confirm("Delete this contract?")) return;
    const { error } = await supabase.from(TABLE[owner]).delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    refresh();
  }

  return (
    <div className="space-y-6">
      {viewerRole === "admin" && (
        <div className="space-y-3 border border-border p-5">
          <p className="brew-eyebrow">Send a new contract</p>
          <input className={input} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Contract title" />
          <textarea className={`${input} min-h-[200px]`} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Paste the full contract text here" />
          <button type="button" className={btn} disabled={saving} onClick={create}>{saving ? "Sending…" : "Send to model"}</button>
        </div>
      )}
      {data.length === 0 ? (
        <Empty>{viewerRole === "admin" ? `No contracts sent to this ${owner} yet.` : "No contracts to review yet. The agency will send them here."}</Empty>
      ) : (
        data.map((c) => <ContractCard key={c.id} c={c} owner={owner} viewerRole={viewerRole} onChange={refresh} onDelete={() => remove(c.id)} />)
      )}
    </div>
  );
}

function escapeHtml(t: string): string {
  return t.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch] as string);
}

/** Opens a print-ready copy so the model can save the agreement as a PDF. */
function downloadContract(c: Contract): void {
  const w = window.open("", "_blank");
  if (!w) { toast.error("Allow pop-ups to download the contract."); return; }
  const sig = c.status === "signed"
    ? `<p><strong>Signed by:</strong> ${escapeHtml(c.signed_name ?? "")}<br/><strong>Date:</strong> ${c.signed_at ? new Date(c.signed_at).toLocaleString() : ""}</p>`
    : "<p><em>Not yet signed.</em></p>";
  w.document.write(`<!doctype html><html><head><title>${escapeHtml(c.title)}</title><style>body{font-family:Georgia,serif;max-width:720px;margin:40px auto;padding:0 24px;line-height:1.6}h1{font-size:24px;text-transform:uppercase;letter-spacing:.05em}pre{white-space:pre-wrap;font-family:inherit}@page{margin:18mm}</style></head><body><p>BREW MODEL MANAGEMENT</p><h1>${escapeHtml(c.title)}</h1><p>Issued ${c.created_at.slice(0, 10)}</p><pre>${escapeHtml(c.body)}</pre><hr/>${sig}</body></html>`);
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 300);
}

function ContractCard({ c, owner, viewerRole, onChange, onDelete }: { c: Contract; owner: Owner; viewerRole: "admin" | "model"; onChange: () => void; onDelete: () => void }) {
  const [open, setOpen] = useState(viewerRole === "model" && c.status !== "signed");
  const [name, setName] = useState("");
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const signed = c.status === "signed";

  async function sign(): Promise<void> {
    setBusy(true);
    const { error } = await supabase.rpc(SIGN_RPC[owner], { _contract_id: c.id, _name: name });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Contract signed. Thank you!");
    onChange();
  }

  return (
    <div className="border border-border">
      <button type="button" onClick={() => setOpen(!open)} className="flex w-full min-h-[56px] items-center justify-between gap-4 p-5 text-left hover:bg-muted">
        <span>
          <span className="block text-sm font-medium">{c.title}</span>
          <span className="block text-xs text-muted-foreground">Sent {c.created_at.slice(0, 10)}</span>
        </span>
        <span className="text-xs uppercase tracking-[0.15em]">{signed ? "Signed" : "Awaiting signature"}</span>
      </button>
      {open && (
        <div className="space-y-4 border-t border-border p-5">
          <div className="max-h-[420px] overflow-y-auto whitespace-pre-wrap text-sm leading-relaxed">{c.body}</div>
          {signed ? (
            <p className="text-sm">Signed by <strong>{c.signed_name}</strong> on {c.signed_at ? new Date(c.signed_at).toLocaleString() : ""}</p>
          ) : viewerRole === "model" ? (
            <div className="space-y-3 border-t border-border pt-4">
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1" />
                I have read and agree to this contract.
              </label>
              <input className={input} value={name} onChange={(e) => setName(e.target.value)} placeholder="Type your full legal name to sign" />
              <button type="button" className={btn} disabled={busy || !agree || name.trim().length < 2} onClick={sign}>
                {busy ? "Signing…" : "Sign contract"}
              </button>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Waiting for the model to sign.</p>
          )}
          <button type="button" className={btn} onClick={() => downloadContract(c)}>Download PDF</button>
          {viewerRole === "admin" && (
            <button type="button" onClick={onDelete} className="text-xs uppercase tracking-[0.2em] underline underline-offset-4">Delete</button>
          )}
        </div>
      )}
    </div>
  );
}
