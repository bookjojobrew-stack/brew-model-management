import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { DashboardShell, StatCard, fieldClass, btnClass, Section, Empty, Table, Td } from "@/components/site/DashboardShell";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard — Brew Model Management" },
      { name: "description", content: "Agency administration for models, jobs and payments." },
      { property: "og:title", content: "Admin Dashboard — Brew Model Management" },
      { property: "og:description", content: "Manage models, jobs and payments." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminDashboard,
});

const JOB_STATUSES = ["upcoming", "confirmed", "completed", "cancelled"] as const;
const PAYMENT_STATUSES = ["pending", "paid", "overdue"] as const;
const BOOKING_STATUSES = ["new", "contacted", "quoted", "confirmed", "closed", "cancelled"] as const;
const CURRENCY_CODES = ["USD", "GHS", "ZAR"] as const;

function money(amount: number, currency: string) {
  return `${currency} ${Number(amount).toLocaleString("en-US")}`;
}

function slugify(v: string) {
  return v.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function AdminDashboard() {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [openBooking, setOpenBooking] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: async () => {
      const { data: auth } = await supabase.auth.getUser();
      const roles = await supabase.from("user_roles").select("role").eq("user_id", auth.user?.id ?? "");
      const isAdmin = (roles.data ?? []).some((r) => r.role === "admin" || r.role === "staff");
      if (!isAdmin) return { isAdmin: false as const, models: [], jobs: [], payments: [], bookings: [] };
      const [models, jobs, payments, profiles, bookings] = await Promise.all([
        supabase.from("models").select("id, name, slug, location, published, user_id").order("name"),
        supabase.from("jobs").select("*").order("job_date", { ascending: false }),
        supabase.from("payments").select("*").order("created_at", { ascending: false }),
        supabase.from("profiles").select("id, email, full_name").order("created_at"),
        supabase.from("bookings").select("*").order("created_at", { ascending: false }),
      ]);
      return {
        isAdmin: true as const,
        profiles: profiles.data ?? [],
        models: models.data ?? [],
        jobs: jobs.data ?? [],
        payments: payments.data ?? [],
        bookings: bookings.data ?? [],
      };
    },
  });

  const refresh = () => qc.invalidateQueries({ queryKey: ["admin-dashboard"] });

  if (isLoading) {
    return <DashboardShell title="Admin"><p className="text-sm text-muted-foreground">Loading…</p></DashboardShell>;
  }

  if (!data?.isAdmin) {
    return (
      <DashboardShell title="Admin">
        <Empty>This account does not have agency administrator access.</Empty>
      </DashboardShell>
    );
  }

  const models = data.models;
  const profiles = data.profiles;
  const linkedIds = new Set(models.map((m) => m.user_id).filter(Boolean) as string[]);
  const unlinkedProfiles = profiles.filter((p) => !linkedIds.has(p.id));
  const accountLabel = (id: string | null) => {
    if (!id) return "—";
    const p = profiles.find((x) => x.id === id);
    return p ? (p.email ?? p.full_name ?? id) : id;
  };

  const linkAccount = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setBusy(true);
    const { error } = await supabase.from("models").update({ user_id: d["user_id"]! }).eq("id", d["model_id"]!);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Account linked.");
    form.reset();
    refresh();
  };

  const unlinkAccount = async (modelId: string) => {
    const { error } = await supabase.from("models").update({ user_id: null }).eq("id", modelId);
    if (error) { toast.error(error.message); return; }
    toast.success("Account unlinked.");
    refresh();
  };
  const nameOf = (id: string) => models.find((m) => m.id === id)?.name ?? "—";

  const addModel = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setBusy(true);
    const { error } = await supabase.from("models").insert({
      name: d["name"]!,
      slug: slugify(d["name"]!),
      location: d["location"] || "Accra",
      user_id: d["user_id"] ? d["user_id"] : null,
      published: false,
    });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Model profile created.");
    form.reset();
    refresh();
  };

  const addJob = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setBusy(true);
    const { error } = await supabase.from("jobs").insert({
      model_id: d["model_id"]!,
      title: d["title"]!,
      client: d["client"] || null,
      location: d["location"] || null,
      job_date: d["job_date"] || null,
      status: d["status"] || "upcoming",
      rate_amount: Number(d["rate_amount"] || 0),
      currency: d["currency"] || "USD",
    });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Job added.");
    form.reset();
    refresh();
  };

  const addPayment = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setBusy(true);
    const { error } = await supabase.from("payments").insert({
      model_id: d["model_id"]!,
      job_id: d["job_id"] ? d["job_id"] : null,
      amount: Number(d["amount"] || 0),
      currency: d["currency"] || "USD",
      status: d["status"] || "pending",
      paid_at: d["paid_at"] || null,
      method: d["method"] || null,
    });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Payment recorded.");
    form.reset();
    refresh();
  };

  const updateJobStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("jobs").update({ status }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    refresh();
  };

  const updatePaymentStatus = async (id: string, status: string) => {
    const { error } = await supabase
      .from("payments")
      .update({ status, paid_at: status === "paid" ? new Date().toISOString().slice(0, 10) : null })
      .eq("id", id);
    if (error) { toast.error(error.message); return; }
    refresh();
  };

  const paidTotal = data.payments.filter((p) => p.status === "paid").reduce((a, p) => a + Number(p.amount), 0);

  return (
    <DashboardShell title="Agency Admin" subtitle="Models, jobs and payments">
      <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-background"><StatCard label="Models" value={String(models.length)} /></div>
        <div className="bg-background"><StatCard label="Jobs" value={String(data.jobs.length)} /></div>
        <div className="bg-background"><StatCard label="Payments" value={String(data.payments.length)} /></div>
        <div className="bg-background"><StatCard label="Paid out" value={paidTotal.toLocaleString("en-US")} hint="Mixed currencies" /></div>
      </div>

      <Section title="Create model profile">
        <form onSubmit={addModel} className="grid gap-3 border border-border p-6 md:grid-cols-4">
          <input name="name" required placeholder="Full name" aria-label="Full name" className={fieldClass} />
          <select name="location" aria-label="Location" className={fieldClass} defaultValue="Accra">
            <option>Accra</option>
            <option>Cape Town</option>
            <option>Other</option>
          </select>
          <input name="user_id" placeholder="Login user ID (optional)" aria-label="Login user ID" className={fieldClass} />
          <button type="submit" disabled={busy} className={btnClass}>Create</button>
        </form>
      </Section>

      <Section title="Model accounts">
        <form onSubmit={linkAccount} className="grid gap-3 border border-border p-6 md:grid-cols-3">
          <select name="user_id" required aria-label="Registered account" className={fieldClass}>
            <option value="">Registered account…</option>
            {unlinkedProfiles.map((p) => (
              <option key={p.id} value={p.id}>{p.email ?? p.full_name ?? p.id}</option>
            ))}
          </select>
          <select name="model_id" required aria-label="Model profile" className={fieldClass}>
            <option value="">Model profile…</option>
            {models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <button type="submit" disabled={busy} className={btnClass}>Link account</button>
        </form>
        <div className="mt-4">
          {models.length === 0 ? <Empty>No model profiles yet.</Empty> : (
            <Table head={["Model", "Linked account", ""]}>
              {models.map((m) => (
                <tr key={m.id} className="border-t border-border">
                  <Td>{m.name}</Td>
                  <Td>{accountLabel(m.user_id)}</Td>
                  <Td>
                    {m.user_id ? (
                      <button
                        type="button"
                        onClick={() => unlinkAccount(m.id)}
                        className="text-xs uppercase tracking-[0.15em] underline underline-offset-4"
                      >
                        Unlink
                      </button>
                    ) : "—"}
                  </Td>
                </tr>
              ))}
            </Table>
          )}
        </div>
      </Section>

      <Section title="Add job">
        <form onSubmit={addJob} className="grid gap-3 border border-border p-6 md:grid-cols-4">
          <select name="model_id" required aria-label="Model" className={fieldClass}>
            <option value="">Model…</option>
            {models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <input name="title" required placeholder="Job title" aria-label="Job title" className={fieldClass} />
          <input name="client" placeholder="Client" aria-label="Client" className={fieldClass} />
          <input name="location" placeholder="Location" aria-label="Job location" className={fieldClass} />
          <input name="job_date" type="date" aria-label="Job date" className={fieldClass} />
          <input name="rate_amount" type="number" min="0" step="0.01" placeholder="Rate" aria-label="Rate" className={fieldClass} />
          <select name="currency" aria-label="Currency" className={fieldClass}>
            {CURRENCY_CODES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select name="status" aria-label="Status" className={fieldClass}>
            {JOB_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <button type="submit" disabled={busy} className={`${btnClass} md:col-span-4`}>Add job</button>
        </form>
      </Section>

      <Section title="Jobs">
        {data.jobs.length === 0 ? <Empty>No jobs yet.</Empty> : (
          <Table head={["Date", "Model", "Job", "Client", "Rate", "Status"]}>
            {data.jobs.map((j) => (
              <tr key={j.id} className="border-t border-border">
                <Td>{j.job_date ?? "TBC"}</Td>
                <Td>{nameOf(j.model_id)}</Td>
                <Td>{j.title}</Td>
                <Td>{j.client ?? "—"}</Td>
                <Td>{money(Number(j.rate_amount), j.currency)}</Td>
                <Td>
                  <select
                    aria-label="Job status"
                    value={j.status}
                    onChange={(e) => updateJobStatus(j.id, e.target.value)}
                    className="h-9 border border-border bg-background px-2 text-xs uppercase tracking-[0.15em]"
                  >
                    {JOB_STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Section>

      <Section title="Record payment">
        <form onSubmit={addPayment} className="grid gap-3 border border-border p-6 md:grid-cols-4">
          <select name="model_id" required aria-label="Model" className={fieldClass}>
            <option value="">Model…</option>
            {models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <select name="job_id" aria-label="Job" className={fieldClass}>
            <option value="">Job (optional)…</option>
            {data.jobs.map((j) => <option key={j.id} value={j.id}>{j.title} — {nameOf(j.model_id)}</option>)}
          </select>
          <input name="amount" type="number" min="0" step="0.01" required placeholder="Amount" aria-label="Amount" className={fieldClass} />
          <select name="currency" aria-label="Currency" className={fieldClass}>
            {CURRENCY_CODES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select name="status" aria-label="Payment status" className={fieldClass}>
            {PAYMENT_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <input name="paid_at" type="date" aria-label="Paid on" className={fieldClass} />
          <input name="method" placeholder="Method" aria-label="Method" className={fieldClass} />
          <button type="submit" disabled={busy} className={btnClass}>Record</button>
        </form>
      </Section>

      <Section title="Payments">
        {data.payments.length === 0 ? <Empty>No payments yet.</Empty> : (
          <Table head={["Model", "Amount", "Paid on", "Method", "Status"]}>
            {data.payments.map((p) => (
              <tr key={p.id} className="border-t border-border">
                <Td>{nameOf(p.model_id)}</Td>
                <Td>{money(Number(p.amount), p.currency)}</Td>
                <Td>{p.paid_at ?? "—"}</Td>
                <Td>{p.method ?? "—"}</Td>
                <Td>
                  <select
                    aria-label="Payment status"
                    value={p.status}
                    onChange={(e) => updatePaymentStatus(p.id, e.target.value)}
                    className="h-9 border border-border bg-background px-2 text-xs uppercase tracking-[0.15em]"
                  >
                    {PAYMENT_STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Section>
    </DashboardShell>
  );
}
