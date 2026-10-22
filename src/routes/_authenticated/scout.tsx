import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ScoutContracts } from "@/components/site/ModelContracts";
import { DashboardShell, StatCard, Section, Empty, Table, Td } from "@/components/site/DashboardShell";

export const Route = createFileRoute("/_authenticated/scout")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Scout Dashboard | Brew Model Management" },
      { name: "description", content: "Upcoming castings, confirmed bookings and your calendar as a Brew scout." },
      { property: "og:title", content: "Scout Dashboard | Brew Model Management" },
      { property: "og:description", content: "Castings, bookings and calendar for Brew scouts." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ScoutDashboard,
});

type Entry = { date: string; label: string; detail: string; kind: "Casting" | "Booking" };

function fmt(d: string) {
  return new Date(d + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function ScoutDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ["scout-dashboard"],
    queryFn: async () => {
      const { data: id } = await supabase.rpc("claim_scout_profile");
      if (!id) return null;
      const today = new Date().toISOString().slice(0, 10);
      const [me, castings, bookings] = await Promise.all([
        supabase.from("scout_applications").select("full_name, city, country").eq("id", id).maybeSingle(),
        supabase
          .from("castings")
          .select("id, title, client, location, country, casting_date, end_date, criteria")
          .eq("published", true)
          .order("casting_date", { ascending: true }),
        supabase.rpc("scout_bookings"),
      ]);
      return {
        id: id as string,
        me: me.data,
        castings: (castings.data ?? []).filter((c) => (c.end_date ?? c.casting_date) >= today),
        bookings: (bookings.data ?? []) as {
          id: string; shoot_date: string | null; shoot_location: string | null;
          project_type: string | null; model_name: string | null; status: string;
        }[],
        today,
      };
    },
    refetchInterval: 30000,
  });

  if (isLoading) {
    return <DashboardShell title="Scout dashboard"><p className="text-sm text-muted-foreground">Loading…</p></DashboardShell>;
  }
  if (!data) {
    return (
      <DashboardShell title="Scout dashboard">
        <p className="text-sm text-muted-foreground">
          Your scout dashboard opens once the agency approves your scout application. Make sure you signed up with the
          same email you applied with. Not applied yet? <Link to="/become-a-scout" className="underline underline-offset-4">Apply as a scout</Link>.
        </p>
      </DashboardShell>
    );
  }

  const upcomingBookings = data.bookings.filter((b) => b.shoot_date && b.shoot_date >= data.today);
  const calendar: Entry[] = [
    ...data.castings.map((c) => ({
      date: c.casting_date, kind: "Casting" as const, label: c.title,
      detail: [c.location, c.country].filter(Boolean).join(", "),
    })),
    ...upcomingBookings.map((b) => ({
      date: b.shoot_date!, kind: "Booking" as const, label: b.project_type ?? "Booking",
      detail: [b.model_name, b.shoot_location].filter(Boolean).join(" · "),
    })),
  ].sort((a, b) => a.date.localeCompare(b.date));

  const months = new Map<string, Entry[]>();
  for (const e of calendar) {
    const m = new Date(e.date + "T00:00:00").toLocaleDateString("en-GB", { month: "long", year: "numeric" });
    months.set(m, [...(months.get(m) ?? []), e]);
  }

  return (
    <DashboardShell title={`Welcome, ${data.me?.full_name ?? "scout"}`}>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Upcoming castings" value={String(data.castings.length)} />
        <StatCard label="Upcoming bookings" value={String(upcomingBookings.length)} />
        <StatCard label="Scouting city" value={data.me?.city || data.me?.country || "Not set"} />
      </div>

      <Section title="My contracts">
        <ScoutContracts scoutId={data.id} viewerRole="scout" />
      </Section>

      <Section title="Calendar">
        {calendar.length === 0 ? <Empty>Nothing scheduled yet.</Empty> : (
          <div className="space-y-8">
            {[...months.entries()].map(([m, items]) => (
              <div key={m}>
                <p className="brew-eyebrow text-muted-foreground">{m}</p>
                <ul className="mt-3 divide-y divide-border border border-border">
                  {items.map((e, i) => (
                    <li key={i} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 p-4 text-sm">
                      <span className="w-28 shrink-0 font-medium">{fmt(e.date)}</span>
                      <span className="text-xs uppercase tracking-[0.15em] text-muted-foreground">{e.kind}</span>
                      <span>{e.label}</span>
                      {e.detail ? <span className="text-muted-foreground">{e.detail}</span> : null}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section title="Upcoming castings">
        {data.castings.length === 0 ? <Empty>No upcoming castings.</Empty> : (
          <Table head={["Date", "Casting", "Location", "Looking for"]}>
            {data.castings.map((c) => (
              <tr key={c.id}>
                <Td>{fmt(c.casting_date)}{c.end_date && c.end_date !== c.casting_date ? ` to ${fmt(c.end_date)}` : ""}</Td>
                <Td>{c.title}{c.client ? ` · ${c.client}` : ""}</Td>
                <Td>{[c.location, c.country].filter(Boolean).join(", ")}</Td>
                <Td>{c.criteria ?? ""}</Td>
              </tr>
            ))}
          </Table>
        )}
      </Section>

      <Section title="Confirmed bookings">
        {data.bookings.length === 0 ? <Empty>No confirmed bookings yet.</Empty> : (
          <Table head={["Date", "Job type", "Model", "Location", "Status"]}>
            {data.bookings.map((b) => (
              <tr key={b.id}>
                <Td>{b.shoot_date ? fmt(b.shoot_date) : "To be confirmed"}</Td>
                <Td>{b.project_type ?? ""}</Td>
                <Td>{b.model_name ?? ""}</Td>
                <Td>{b.shoot_location ?? ""}</Td>
                <Td className="uppercase tracking-[0.15em] text-xs">{b.status}</Td>
              </tr>
            ))}
          </Table>
        )}
      </Section>
    </DashboardShell>
  );
}
