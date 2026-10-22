import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { DashboardShell, StatCard, Section, Empty, Table, Td } from "@/components/site/DashboardShell";
import { MessageThread } from "@/components/site/MessageThread";
import { ShootCalendar } from "@/components/site/ShootCalendar";
import { ModelContracts } from "@/components/site/ModelContracts";


export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Model Dashboard | Brew Model Management" },
      { name: "description", content: "Your jobs, earnings and payment status with Brew Model Management." },
      { property: "og:title", content: "Model Dashboard | Brew Model Management" },
      { property: "og:description", content: "Track your shoots, earnings and payments." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ModelDashboard,
});

function money(amount: number, currency: string) {
  return `${currency} ${amount.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

function sumByCurrency(rows: { amount: number; currency: string }[]) {
  const map = new Map<string, number>();
  for (const r of rows) map.set(r.currency, (map.get(r.currency) ?? 0) + Number(r.amount));
  if (map.size === 0) return ", ";
  return [...map.entries()].map(([c, a]) => money(a, c)).join(" · ");
}

function ModelDashboard() {
  const [chatOpen, setChatOpen] = useState(false);
  const rowRef = useRef<HTMLButtonElement | null>(null);
  const backRef = useRef<HTMLButtonElement | null>(null);
  const firstRender = useRef(true);

  // Move focus with the view so keyboard/screen-reader users land in the chat
  // when it opens and back on the conversation row when it closes.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (chatOpen) backRef.current?.focus();
    else rowRef.current?.focus();
  }, [chatOpen]);



  const { data, isLoading } = useQuery({
    queryKey: ["model-dashboard"],
    queryFn: async () => {
      const { data: auth } = await supabase.auth.getUser();
      const userId = auth.user?.id ?? null;
      if (!userId) return { me: null, jobs: [], payments: [], messages: [], castings: [] };

      // Link this login to the model profile with the same confirmed email, if not linked yet.
      await supabase.rpc("claim_model_profile").then(() => undefined, () => undefined);

      // Always resolve the model profile linked to THIS authenticated user.
      const me = await supabase
        .from("models")
        .select("id, name, slug, location, availability")
        .eq("user_id", userId)
        .maybeSingle();

      if (!me.data) {
        const { data: scoutId } = await supabase.rpc("claim_scout_profile");
        return { me: null, scout: !!scoutId, jobs: [], payments: [], messages: [], applications: [], bookings: [], castings: [] };
      }
      const modelId = me.data.id;

      const [jobs, payments, messages, applications, bookings, castings] = await Promise.all([
        supabase.from("jobs").select("*").eq("model_id", modelId).order("job_date", { ascending: true }),
        supabase.from("payments").select("*").eq("model_id", modelId).order("created_at", { ascending: false }),
        supabase
          .from("messages")
          .select("id, sender_role, sender_name, body, read_at, created_at")
          .eq("model_id", modelId)
          .order("created_at", { ascending: true }),
        supabase
          .from("applications")
          .select("id, full_name, status, created_at, city, country")
          .eq("user_id", userId)
          .order("created_at", { ascending: false }),
        supabase
          .from("bookings")
          .select("id, reference, company, project_type, shoot_date, shoot_location, status, created_at")
          .eq("model_id", modelId)
          .order("created_at", { ascending: false }),
        supabase
          .from("castings")
          .select("id, title, client, location, country, casting_date, end_date, criteria, description")
          .eq("published", true)
          .order("casting_date", { ascending: true }),
      ]);
      return {
        me: me.data,
        jobs: jobs.data ?? [],
        payments: payments.data ?? [],
        messages: messages.data ?? [],
        applications: applications.data ?? [],
        bookings: bookings.data ?? [],
        castings: (castings.data ?? []).filter(
          (c) => (c.end_date ?? c.casting_date) >= new Date().toISOString().slice(0, 10),
        ),
      };
    },
    refetchInterval: 15000,
    refetchOnWindowFocus: true,
  });


  if (isLoading) {
    return <DashboardShell title="Dashboard"><p className="text-sm text-muted-foreground">Loading…</p></DashboardShell>;
  }

  if (data && "scout" in data && data.scout) return <Navigate to="/scout" replace />;

  if (!data?.me) {
    return (
      <DashboardShell title="Dashboard">
        <p className="text-sm text-muted-foreground">
          No model profile is linked to this account yet. Please contact the agency, or if you are staff open the{" "}
          <Link to="/admin" search={{ view: "hub" }} className="underline underline-offset-4">admin dashboard</Link>.
        </p>
      </DashboardShell>
    );
  }

  const jobs = data.jobs;
  const payments = data.payments;
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = jobs.filter((j) => j.status !== "cancelled" && j.status !== "completed" && (!j.job_date || j.job_date >= today));
  const completed = jobs.filter((j) => j.status === "completed");
  const paid = payments.filter((p) => p.status === "paid" || p.approved_at);
  const pending = payments.filter((p) => p.status !== "paid" && !p.approved_at);
  const history = [...payments].sort((a, b) => (b.paid_at ?? b.created_at).localeCompare(a.paid_at ?? a.created_at));
  const unreadMessages = (data.messages ?? []).filter(
    (m) => m.sender_role === "admin" && !m.read_at,
  ).length;
  const lastPayout = history.find((p) => p.paid_at && (p.status === "paid" || p.approved_at));
  const lastMessage = (data.messages ?? [])[data.messages.length - 1];


  return (
    <DashboardShell
      title={data.me.name}
      subtitle={`${data.me.location} · ${data.me.availability}`}
      nav={
        <Link to="/models/$slug" params={{ slug: data.me.slug }} className="brew-eyebrow opacity-70 hover:opacity-100">
          Public profile
        </Link>
      }
    >
      <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-background"><StatCard label="Total earnings" value={sumByCurrency(paid)} hint={lastPayout ? `Last payout ${lastPayout.paid_at}` : "Approved payouts"} /></div>
        <div className="bg-background"><StatCard label="Outstanding" value={sumByCurrency(pending)} hint={`${pending.length} payment(s) pending`} /></div>
        <div className="bg-background"><StatCard label="Upcoming shoots" value={String(upcoming.length)} /></div>
        <div className="bg-background"><StatCard label="Completed jobs" value={String(completed.length)} /></div>
        <div className="bg-background"><StatCard label="Unread messages" value={String(unreadMessages)} hint="From the agency" /></div>
      </div>


      <Section title="My contracts">
        <ModelContracts modelId={data.me.id} viewerRole="model" />
      </Section>

      <Section title="Calendar">
        <ShootCalendar
          modelId={data.me.id}
          viewerRole="model"
          emptyLabel="No dates booked yet. Request a shoot date or block out days you are unavailable."
        />
      </Section>

      <Section title="Upcoming castings">
        {(data.castings ?? []).length === 0 ? (
          <Empty>No castings announced yet. New casting calls will appear here.</Empty>
        ) : (
          <Table head={["Date", "Casting", "Location", "Criteria"]}>
            {(data.castings ?? []).map((c) => (
              <tr key={c.id} className="border-t border-border">
                <Td>{c.casting_date}{c.end_date && c.end_date !== c.casting_date ? ` → ${c.end_date}` : ""}</Td>
                <Td>{c.title}{c.client ? `, ${c.client}` : ""}</Td>
                <Td>{[c.location, c.country].filter(Boolean).join(", ") || "-"}</Td>
                <Td>{c.criteria ?? "-"}</Td>
              </tr>
            ))}
          </Table>
        )}
      </Section>

      <Section title="Messages">
        {chatOpen ? (
          <div>
            <button
              ref={backRef}
              type="button"
              onClick={() => setChatOpen(false)}
              aria-label="Back to all conversations"
              className="mb-4 inline-flex min-h-[44px] items-center gap-2 border border-border px-4 text-xs uppercase tracking-[0.2em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              All conversations
            </button>
            <MessageThread
              modelId={data.me.id}
              viewerRole="model"
              senderName={data.me.name}
              emptyLabel="No messages yet. Send the agency a note and they will reply here."
            />
          </div>
        ) : (
          <ul className="list-none space-y-px" aria-label="Your conversations">
            <li>
              <button
                ref={rowRef}
                type="button"
                onClick={() => setChatOpen(true)}
                aria-label={
                  unreadMessages > 0
                    ? `Open conversation with Brew Agency, ${unreadMessages} unread message${unreadMessages === 1 ? "" : "s"}`
                    : "Open conversation with Brew Agency"
                }
                className="flex w-full min-h-[64px] items-center justify-between gap-4 border border-border p-5 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <span className="min-w-0">
                  <span className="block text-sm font-medium">Brew Agency</span>
                  <span className="mt-1 block truncate text-sm text-muted-foreground">
                    {lastMessage
                      ? `${lastMessage.sender_role === "model" ? "You: " : ""}${lastMessage.body}`
                      : "No messages yet, tap to start the conversation."}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-3">
                  {unreadMessages > 0 && (
                    <span
                      role="status"
                      aria-label={`${unreadMessages} unread message${unreadMessages === 1 ? "" : "s"} from the agency`}
                      className="rounded-full bg-foreground px-2.5 py-1 text-[11px] font-medium text-background"
                    >
                      {unreadMessages} new
                    </span>
                  )}
                  <ChevronRight className="h-5 w-5 opacity-60" aria-hidden="true" />
                </span>
              </button>
            </li>
          </ul>
        )}
      </Section>




      <Section title="My applications">
        {(data.applications ?? []).length === 0 ? (
          <Empty>No applications linked to this account.</Empty>
        ) : (
          <Table head={["Submitted", "Name", "Location", "Status"]}>
            {(data.applications ?? []).map((a) => (
              <tr key={a.id} className="border-t border-border">
                <Td>{a.created_at.slice(0, 10)}</Td>
                <Td>{a.full_name}</Td>
                <Td>{[a.city, a.country].filter(Boolean).join(", ") || "-"}</Td>
                <Td className="uppercase tracking-[0.15em] text-xs">{a.status}</Td>
              </tr>
            ))}
          </Table>
        )}
      </Section>

      <Section title="Booking enquiries">
        {(data.bookings ?? []).length === 0 ? (
          <Empty>No booking enquiries assigned to you yet.</Empty>
        ) : (
          <Table head={["Date", "Company", "Project", "Shoot date", "Location", "Status"]}>
            {(data.bookings ?? []).map((b) => (
              <tr key={b.id} className="border-t border-border">
                <Td>{b.created_at.slice(0, 10)}</Td>
                <Td>{b.company}</Td>
                <Td>{b.project_type ?? "-"}</Td>
                <Td>{b.shoot_date ?? "TBC"}</Td>
                <Td>{b.shoot_location ?? "-"}</Td>
                <Td className="uppercase tracking-[0.15em] text-xs">{b.status}</Td>
              </tr>
            ))}
          </Table>
        )}
      </Section>

      <Section title="Upcoming shoots">
        {upcoming.length === 0 ? (
          <Empty>No upcoming shoots scheduled.</Empty>
        ) : (
          <Table head={["Date", "Time", "Job", "Client", "Location", "Rate", "Status"]}>
            {upcoming.map((j) => (
              <tr key={j.id} className="border-t border-border">
                <Td>{j.job_date ?? "TBC"}</Td>
                <Td>{[j.start_time, j.end_time_of_day].filter(Boolean).join(" to ") || "TBC"}</Td>
                <Td>{j.title}</Td>
                <Td>{j.client ?? ", "}</Td>
                <Td>{j.location ?? ", "}</Td>
                <Td>{money(Number(j.rate_amount), j.currency)}</Td>
                <Td className="uppercase tracking-[0.15em] text-xs">{j.status}</Td>
              </tr>
            ))}
          </Table>
        )}
      </Section>

      <Section title="Completed jobs">
        {completed.length === 0 ? (
          <Empty>No completed jobs yet.</Empty>
        ) : (
          <Table head={["Date", "Job", "Client", "Rate"]}>
            {completed.map((j) => (
              <tr key={j.id} className="border-t border-border">
                <Td>{j.job_date ?? ", "}</Td>
                <Td>{j.title}</Td>
                <Td>{j.client ?? ", "}</Td>
                <Td>{money(Number(j.rate_amount), j.currency)}</Td>
              </tr>
            ))}
          </Table>
        )}
      </Section>

      <Section title="Payment history">
        {history.length === 0 ? (
          <Empty>No payments recorded yet.</Empty>
        ) : (
          <Table head={["Payout date", "Amount", "Status", "Destination", "Method", "Notes"]}>
            {history.map((p) => (
              <tr key={p.id} className="border-t border-border">
                <Td>{p.paid_at ?? "Scheduled"}</Td>
                <Td>{money(Number(p.amount), p.currency)}</Td>
                <Td className="uppercase tracking-[0.15em] text-xs">
                  {p.approved_at ? `${p.status} · approved` : p.status}
                </Td>
                <Td>{p.payout_destination ?? ", "}</Td>
                <Td>{p.method ?? ", "}</Td>
                <Td>{p.notes ?? ", "}</Td>
              </tr>
            ))}
          </Table>
        )}
      </Section>

    </DashboardShell>
  );
}

