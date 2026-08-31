import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { DashboardShell, StatCard } from "@/components/site/DashboardShell";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Model Dashboard — Brew Model Management" },
      { name: "description", content: "Your jobs, earnings and payment status with Brew Model Management." },
      { property: "og:title", content: "Model Dashboard — Brew Model Management" },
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
  if (map.size === 0) return "—";
  return [...map.entries()].map(([c, a]) => money(a, c)).join(" · ");
}

function ModelDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ["model-dashboard"],
    queryFn: async () => {
      const [me, jobs, payments] = await Promise.all([
        supabase.from("models").select("id, name, slug, location, availability").limit(1).maybeSingle(),
        supabase.from("jobs").select("*").order("job_date", { ascending: true }),
        supabase.from("payments").select("*").order("created_at", { ascending: false }),
      ]);
      return { me: me.data, jobs: jobs.data ?? [], payments: payments.data ?? [] };
    },
  });

  if (isLoading) {
    return <DashboardShell title="Dashboard"><p className="text-sm text-muted-foreground">Loading…</p></DashboardShell>;
  }

  if (!data?.me) {
    return (
      <DashboardShell title="Dashboard">
        <p className="text-sm text-muted-foreground">
          No model profile is linked to this account yet. Please contact the agency, or if you are staff open the{" "}
          <Link to="/admin" className="underline underline-offset-4">admin dashboard</Link>.
        </p>
      </DashboardShell>
    );
  }

  const jobs = data.jobs;
  const payments = data.payments;
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = jobs.filter((j) => j.status !== "cancelled" && j.status !== "completed" && (!j.job_date || j.job_date >= today));
  const completed = jobs.filter((j) => j.status === "completed");
  const paid = payments.filter((p) => p.status === "paid");
  const pending = payments.filter((p) => p.status !== "paid");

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
        <div className="bg-background"><StatCard label="Total earnings" value={sumByCurrency(paid)} hint="Paid to date" /></div>
        <div className="bg-background"><StatCard label="Outstanding" value={sumByCurrency(pending)} hint={`${pending.length} payment(s) pending`} /></div>
        <div className="bg-background"><StatCard label="Upcoming shoots" value={String(upcoming.length)} /></div>
        <div className="bg-background"><StatCard label="Completed jobs" value={String(completed.length)} /></div>
      </div>

      <Section title="Upcoming shoots">
        {upcoming.length === 0 ? (
          <Empty>No upcoming shoots scheduled.</Empty>
        ) : (
          <Table head={["Date", "Job", "Client", "Location", "Rate", "Status"]}>
            {upcoming.map((j) => (
              <tr key={j.id} className="border-t border-border">
                <Td>{j.job_date ?? "TBC"}</Td>
                <Td>{j.title}</Td>
                <Td>{j.client ?? "—"}</Td>
                <Td>{j.location ?? "—"}</Td>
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
                <Td>{j.job_date ?? "—"}</Td>
                <Td>{j.title}</Td>
                <Td>{j.client ?? "—"}</Td>
                <Td>{money(Number(j.rate_amount), j.currency)}</Td>
              </tr>
            ))}
          </Table>
        )}
      </Section>

      <Section title="Payments">
        {payments.length === 0 ? (
          <Empty>No payments recorded yet.</Empty>
        ) : (
          <Table head={["Amount", "Status", "Paid on", "Method", "Notes"]}>
            {payments.map((p) => (
              <tr key={p.id} className="border-t border-border">
                <Td>{money(Number(p.amount), p.currency)}</Td>
                <Td className="uppercase tracking-[0.15em] text-xs">{p.status}</Td>
                <Td>{p.paid_at ?? "—"}</Td>
                <Td>{p.method ?? "—"}</Td>
                <Td>{p.notes ?? "—"}</Td>
              </tr>
            ))}
          </Table>
        )}
      </Section>
    </DashboardShell>
  );
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-14">
      <h2 className="brew-eyebrow opacity-60">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="border border-dashed border-border p-6 text-sm text-muted-foreground">{children}</p>;
}

export function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto border border-border">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} className="px-4 py-3 text-[10px] uppercase tracking-[0.2em] opacity-60">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function Td({ children, className }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-4 py-3 align-top ${className ?? ""}`}>{children}</td>;
}
