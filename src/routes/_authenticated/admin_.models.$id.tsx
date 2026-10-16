import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { DashboardShell, Section, Empty, Table, Td, StatCard } from "@/components/site/DashboardShell";
import { ModelGalleryManager } from "@/components/site/ModelGalleryManager";
import { ModelContracts } from "@/components/site/ModelContracts";

export const Route = createFileRoute("/_authenticated/admin_/models/$id")({
  head: () => ({
    meta: [
      { title: "Model Profile | Brew Admin" },
      { name: "description", content: "Photos, bookings, jobs and castings for one model." },
      { property: "og:title", content: "Model Profile | Brew Admin" },
      { property: "og:description", content: "Everything for one model in one place." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminModelProfile,
});

function fmt(d?: string | null) {
  return d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : ", ";
}

function AdminModelProfile() {
  const { id } = Route.useParams();
  const { data, isLoading } = useQuery({
    queryKey: ["admin-model-profile", id],
    queryFn: async () => {
      const { data: auth } = await supabase.auth.getUser();
      const roles = await supabase.from("user_roles").select("role").eq("user_id", auth.user?.id ?? "");
      const isAdmin = (roles.data ?? []).some((r) => r.role === "admin" || r.role === "staff");
      if (!isAdmin) return null;
      const { data: model } = await supabase.from("models").select("*").eq("id", id).maybeSingle();
      if (!model) return { model: null } as const;
      const today = new Date().toISOString().slice(0, 10);
      const [bookings, named, jobs, events, castings] = await Promise.all([
        supabase.from("bookings").select("*").eq("model_id", id).order("created_at", { ascending: false }),
        supabase.from("bookings").select("*").is("model_id", null).ilike("preferred_model", `%${model.name}%`),
        supabase.from("jobs").select("*").eq("model_id", id).order("job_date", { ascending: false }),
        supabase.from("model_calendar_events").select("*").eq("model_id", id).order("start_date", { ascending: false }),
        supabase.from("castings").select("*").eq("published", true).gte("casting_date", today).order("casting_date"),
      ]);
      return {
        model,
        bookings: [...(bookings.data ?? []), ...(named.data ?? [])],
        jobs: jobs.data ?? [],
        events: events.data ?? [],
        castings: castings.data ?? [],
      };
    },
  });

  const back = (
    <Link to="/admin" search={{ view: "models" as never }} className="text-xs uppercase tracking-[0.2em] underline underline-offset-4">
      Back to admin
    </Link>
  );

  if (isLoading) return <DashboardShell title="Model profile" nav={back}><Empty>Loading…</Empty></DashboardShell>;
  if (!data) return <DashboardShell title="Model profile" nav={back}><Empty>Admin access only.</Empty></DashboardShell>;
  if (!data.model) return <DashboardShell title="Model profile" nav={back}><Empty>Model not found.</Empty></DashboardShell>;

  const { model, bookings, jobs, events, castings } = data;
  const castingEvents = events.filter((e) => e.kind !== "blocked");

  return (
    <DashboardShell
      title={model.name}
      subtitle={`${model.location} · ${model.categories.join(", ")} · ${model.published ? "Published" : "Hidden"}`}
      nav={back}
    >
      <div className="grid grid-cols-2 gap-px md:grid-cols-4">
        <StatCard label="Bookings" value={String(bookings.length)} />
        <StatCard label="Jobs" value={String(jobs.length)} />
        <StatCard label="Shoots & castings" value={String(castingEvents.length)} />
        <StatCard label="Open castings" value={String(castings.length)} />
      </div>

      <div className="mt-6">
        <Link to="/models/$slug" params={{ slug: model.slug }} className="text-xs uppercase tracking-[0.2em] underline underline-offset-4">
          View public profile
        </Link>
      </div>

      <Section title="Photos & videos">
        <ModelGalleryManager modelId={model.id} modelName={model.name} />
      </Section>

      <Section title="Contracts">
        <ModelContracts modelId={model.id} viewerRole="admin" />
      </Section>

      <Section title="Booking enquiries">
        {bookings.length === 0 ? <Empty>No bookings for this model yet.</Empty> : (
          <Table head={["Ref", "Client", "Project", "Shoot date", "Location", "Status"]}>
            {bookings.map((b) => (
              <tr key={b.id} className="border-t border-border">
                <Td>{b.reference}</Td>
                <Td>{b.company}<div className="text-xs text-muted-foreground">{b.contact_person}</div></Td>
                <Td>{b.project_type ?? ", "}</Td>
                <Td>{fmt(b.shoot_date)}</Td>
                <Td>{b.shoot_location ?? ", "}</Td>
                <Td className="uppercase text-xs tracking-[0.15em]">{b.status}</Td>
              </tr>
            ))}
          </Table>
        )}
      </Section>

      <Section title="Jobs">
        {jobs.length === 0 ? <Empty>No jobs yet.</Empty> : (
          <Table head={["Job", "Client", "Date", "Location", "Rate", "Status"]}>
            {jobs.map((j) => (
              <tr key={j.id} className="border-t border-border">
                <Td>{j.title}</Td>
                <Td>{j.client ?? ", "}</Td>
                <Td>{fmt(j.job_date)}{j.start_time ? ` · ${j.start_time}` : ""}</Td>
                <Td>{j.location ?? ", "}</Td>
                <Td>{j.currency} {Number(j.rate_amount).toLocaleString("en-US")}</Td>
                <Td className="uppercase text-xs tracking-[0.15em]">{j.status}</Td>
              </tr>
            ))}
          </Table>
        )}
      </Section>

      <Section title="Shoots, castings & blocked dates">
        {events.length === 0 ? <Empty>Nothing on this model's calendar.</Empty> : (
          <Table head={["Type", "Title", "Date", "Status", "Notes"]}>
            {events.map((e) => (
              <tr key={e.id} className="border-t border-border">
                <Td className="uppercase text-xs tracking-[0.15em]">{e.kind}</Td>
                <Td>{e.title ?? ", "}</Td>
                <Td>{fmt(e.start_date)}{e.end_date && e.end_date !== e.start_date ? ` to ${fmt(e.end_date)}` : ""}</Td>
                <Td className="uppercase text-xs tracking-[0.15em]">{e.status}</Td>
                <Td>{e.notes ?? ", "}</Td>
              </tr>
            ))}
          </Table>
        )}
      </Section>

      <Section title="Upcoming open castings">
        {castings.length === 0 ? <Empty>No upcoming castings listed.</Empty> : (
          <Table head={["Casting", "Client", "Date", "Location", "Criteria"]}>
            {castings.map((c) => (
              <tr key={c.id} className="border-t border-border">
                <Td>{c.title}</Td>
                <Td>{c.client ?? ", "}</Td>
                <Td>{fmt(c.casting_date)}</Td>
                <Td>{[c.location, c.country].filter(Boolean).join(", ")}</Td>
                <Td>{c.criteria ?? ", "}</Td>
              </tr>
            ))}
          </Table>
        )}
      </Section>
    </DashboardShell>
  );
}
