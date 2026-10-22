import { shareImageMeta, SHARE_IMAGES } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";

const URL = "https://www.brewmodels.com/casting-calendar";
const TITLE = "Model Casting Calendar 2026: Accra, Cape Town & Johannesburg | Brew";
const DESCRIPTION =
  "Upcoming fashion weeks, runway shows and campaign seasons in Accra, Cape Town and Johannesburg, with dates, venues and casting criteria for models.";

type Event = {
  name: string;
  city: "Accra" | "Cape Town" | "Johannesburg";
  start: string;
  end: string;
  dates: string;
  venue: string;
  criteria: string;
  source: string;
  post?: string;
  cityPath: "/modeling-agency-ghana" | "/modelling-agency-cape-town" | "/modelling-agency-johannesburg";
};

const EVENTS: Event[] = [
  {
    name: "Week of Fashion SS27 (incl. SA Menswear Week)",
    city: "Cape Town",
    start: "2026-10-12",
    end: "2026-10-17",
    dates: "12 to 17 October 2026",
    venue: "Longkloof Precinct, Gardens, Cape Town",
    criteria: "Runway models for womenswear, menswear and graduate shows. Current digitals, a confident walk and fitting availability.",
    source: "Week of Fashion / SA Menswear Week",
    post: "cape-town-summer-campaign-season-models",
    cityPath: "/modelling-agency-cape-town",
  },
  {
    name: "SA Fashion Week AW27 Collections",
    city: "Johannesburg",
    start: "2026-10-21",
    end: "2026-10-25",
    dates: "21 to 25 October 2026",
    venue: "The Forum, Hyde Park Corner, Johannesburg",
    criteria: "Runway and presentation models. Strong walk, accurate measurements and availability for fittings in the days before.",
    source: "South African Fashion Week media release",
    post: "safw-aw27-johannesburg-model-casting-guide",
    cityPath: "/modelling-agency-johannesburg",
  },
  {
    name: "ApaChi Fashion Week 2026: The Vault",
    city: "Cape Town",
    start: "2026-11-07",
    end: "2026-11-07",
    dates: "7 November 2026",
    venue: "Youngblood Art Gallery, 70-72 Bree Street, Cape Town",
    criteria: "Runway models for an evening show. Professional attitude and fresh digitals.",
    source: "ApaChi Fashion Week (Quicket listing)",
    post: "cape-town-summer-campaign-season-models",
    cityPath: "/modelling-agency-cape-town",
  },
  {
    name: "Cape Town summer campaign season",
    city: "Cape Town",
    start: "2026-11-01",
    end: "2027-03-31",
    dates: "November 2026 to March 2027",
    venue: "Locations across Cape Town and the Western Cape",
    criteria: "Commercial, swimwear and lifestyle castings, often at short notice. Natural expression and fast replies.",
    source: "Seasonal production pattern",
    post: "cape-town-summer-campaign-season-models",
    cityPath: "/modelling-agency-cape-town",
  },
  {
    name: "Accra Fashion Week 2026 & Face of AFW",
    city: "Accra",
    start: "2026-12-15",
    end: "2026-12-20",
    dates: "15 to 20 December 2026",
    venue: "Accra, Ghana",
    criteria: "Runway models and Face of Accra Fashion Week contestants. Discipline, personality and catwalk ability.",
    source: "Fashion GHANA",
    post: "accra-fashion-week-2026-casting-guide",
    cityPath: "/modeling-agency-ghana",
  },
];

export const Route = createFileRoute("/casting-calendar")({
  head: () => ({
    meta: [
      ...shareImageMeta(SHARE_IMAGES.editorial),
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: URL },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": EVENTS.map((e) => ({
            "@type": "Event",
            name: e.name,
            startDate: e.start,
            endDate: e.end,
            eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
            eventStatus: "https://schema.org/EventScheduled",
            location: {
              "@type": "Place",
              name: e.venue,
              address: { "@type": "PostalAddress", addressLocality: e.city, addressCountry: e.city === "Accra" ? "GH" : "ZA" },
            },
            description: e.criteria,
          })),
        }),
      },
    ],
  }),
  component: CastingCalendar,
});

function CastingCalendar() {
  return (
    <main className="mx-auto max-w-[1200px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
      <p className="brew-eyebrow text-muted-foreground">
        <Link to="/blog" className="hover:underline">Journal</Link> / Casting calendar
      </p>
      <h1 className="brew-display mt-4 text-4xl md:text-7xl">Casting Calendar</h1>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
        Upcoming fashion weeks, shows and campaign seasons in Accra, Cape Town and Johannesburg, with the
        dates, venues and what casting teams look for. Dates come from organisers and are updated as they change.
      </p>

      <ol className="mt-14 divide-y divide-border border-y border-border">
        {EVENTS.map((e) => (
          <li key={e.name} className="grid gap-4 py-8 md:grid-cols-[200px_1fr]">
            <div>
              <p className="brew-eyebrow">{e.dates}</p>
              <Link to={e.cityPath} className="mt-2 inline-block text-sm text-muted-foreground underline">
                {e.city}
              </Link>
            </div>
            <div>
              <h2 className="brew-display text-2xl md:text-3xl">{e.name}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{e.venue}</p>
              <p className="mt-4 text-sm leading-relaxed"><span className="font-medium">Casting criteria:</span> {e.criteria}</p>
              <p className="mt-2 text-xs text-muted-foreground">Source: {e.source}</p>
              {e.post && (
                <Link to="/blog/$slug" params={{ slug: e.post }} className="mt-4 inline-block brew-eyebrow underline underline-offset-8">
                  Read the casting guide
                </Link>
              )}
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-14 flex flex-col gap-3 sm:flex-row">
        <Link to="/become-a-model" className="inline-flex h-12 items-center justify-center bg-foreground px-8 brew-eyebrow text-background">
          Apply to Brew for free
        </Link>
        <Link to="/book" className="inline-flex h-12 items-center justify-center border border-foreground px-8 brew-eyebrow">
          Book models for a show
        </Link>
      </div>
    </main>
  );
}
