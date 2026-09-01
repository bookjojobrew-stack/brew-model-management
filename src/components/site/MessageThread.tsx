import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export interface ThreadMessage {
  id: string;
  model_id: string;
  sender_role: string;
  sender_id: string | null;
  sender_name: string | null;
  body: string;
  read_at: string | null;
  created_at: string;
}

function stamp(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Two-way thread between a model and the agency.
 * Polls for new messages, marks incoming ones read (read receipts) and
 * raises a toast notification when a new message arrives while open.
 */
export function MessageThread({
  modelId,
  viewerRole,
  senderName,
  emptyLabel = "No messages yet. Start the conversation below.",
}: {
  modelId: string;
  viewerRole: "model" | "admin";
  senderName?: string | null;
  emptyLabel?: string;
}) {
  const qc = useQueryClient();
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const seenIncoming = useRef<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ["thread", modelId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("model_id", modelId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as ThreadMessage[];
    },
    refetchInterval: 15000,
    refetchOnWindowFocus: true,
  });

  const incoming = useMemo(
    () => messages.filter((m) => m.sender_role !== viewerRole),
    [messages, viewerRole],
  );

  // Notify on genuinely new incoming messages (skip the first load).
  useEffect(() => {
    const latest = incoming[incoming.length - 1];
    if (!latest) return;
    if (seenIncoming.current && seenIncoming.current !== latest.id) {
      toast.message(
        viewerRole === "model" ? "New message from the agency" : "New message from the model",
        { description: latest.body.slice(0, 90) },
      );
    }
    seenIncoming.current = latest.id;
  }, [incoming, viewerRole]);

  // Read receipts: mark everything received as read.
  useEffect(() => {
    const unread = incoming.filter((m) => !m.read_at).map((m) => m.id);
    if (unread.length === 0) return;
    void supabase
      .from("messages")
      .update({ read_at: new Date().toISOString() })
      .in("id", unread)
      .then(() => {
        qc.invalidateQueries({ queryKey: ["thread", modelId] });
        qc.invalidateQueries({ queryKey: ["unread-messages"] });
        qc.invalidateQueries({ queryKey: ["model-dashboard"] });
        qc.invalidateQueries({ queryKey: ["admin-dashboard"] });
      });
  }, [incoming, modelId, qc]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages.length]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = body.trim();
    if (!text) return;
    setBusy(true);
    const { data: auth } = await supabase.auth.getUser();
    const { error } = await supabase.from("messages").insert({
      model_id: modelId,
      sender_role: viewerRole,
      sender_id: auth.user?.id ?? null,
      sender_name: senderName ?? auth.user?.email ?? null,
      body: text,
    });
    setBusy(false);
    if (error) {
      toast.error("Message could not be sent.");
      return;
    }
    setBody("");
    qc.invalidateQueries({ queryKey: ["thread", modelId] });
    qc.invalidateQueries({ queryKey: ["unread-messages"] });
    qc.invalidateQueries({ queryKey: ["model-dashboard"] });
    qc.invalidateQueries({ queryKey: ["admin-dashboard"] });
  };

  return (
    <div className="border border-border">
      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-relevant="additions text"
        aria-label={viewerRole === "model" ? "Conversation with Brew Agency" : "Conversation with this model"}
        tabIndex={0}
        className="max-h-[420px] space-y-4 overflow-y-auto p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:p-6"
      >
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading messages…</p>
        ) : messages.length === 0 ? (
          <p className="text-sm text-muted-foreground">{emptyLabel}</p>
        ) : (
          messages.map((m) => {
            const mine = m.sender_role === viewerRole;
            return (
              <div key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                <div className={cn("max-w-[85%] md:max-w-[70%]")}>
                  <p className="brew-eyebrow mb-1 text-[10px] text-muted-foreground">
                    {mine ? "You" : m.sender_role === "admin" ? "Brew Agency" : (m.sender_name ?? "Model")}
                    {" · "}
                    {stamp(m.created_at)}
                  </p>
                  <div
                    className={cn(
                      "whitespace-pre-wrap px-4 py-3 text-sm leading-relaxed",
                      mine
                        ? "bg-foreground text-background"
                        : "border border-border bg-background text-foreground",
                    )}
                  >
                    {m.body}
                  </div>
                  {mine && (
                    <p className="mt-1 text-right text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
                      {m.read_at ? `Read ${stamp(m.read_at)}` : "Sent"}
                    </p>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <form onSubmit={send} className="flex flex-col gap-3 border-t border-border p-5 md:flex-row md:items-end md:p-6">
        <label className="sr-only" htmlFor={`msg-${modelId}`}>
          Write a message
        </label>
        <textarea
          id={`msg-${modelId}`}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={2}
          placeholder={viewerRole === "model" ? "Reply to the agency…" : "Message this model…"}
          aria-label={viewerRole === "model" ? "Reply to the agency" : "Reply to this model"}
          className="w-full resize-none border border-border bg-background px-4 py-3 text-sm outline-none focus:border-foreground focus-visible:ring-2 focus-visible:ring-ring"
        />
        <button
          type="submit"
          disabled={busy || !body.trim()}
          aria-label="Send reply"
          className="h-12 min-h-[44px] shrink-0 bg-foreground px-8 brew-eyebrow text-background transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-40"
        >
          {busy ? "Sending…" : "Send"}
        </button>
      </form>
    </div>
  );
}
