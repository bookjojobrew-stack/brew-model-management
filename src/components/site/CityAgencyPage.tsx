import { shareImageMeta, SHARE_IMAGES } from "@/lib/seo";
import { Link } from "@tanstack/react-router";
import { ModelCard } from "@/components/site/ModelCard";
import type { PublicModel } from "@/lib/brew";

const SITE = "https://www.brewmodels.com";

export type CityConfig = {
  city: "Cape Town" | "Johannesburg";
  path: string;
  title: string;
  description: string;
  region: string;
  lat: number;
  lng: number;
  intro: string;
  areas: string;
  blocks: { heading: string; body: string }[];
  faqs: { q: string; a: string }[];
};

export function cityHead(c: CityConfig) {
  const url = `${SITE}${c.path}`;
  return {
    meta: [
      ...shareImageMeta(SHARE_IMAGES.editorial),
      { title: c.title },
      { name: "description", content: c.description },
      { property: "og:title", content: c.title },
      { property: "og:description", content: c.description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "geo.region", content: c.region },
      { name: "geo.placename", content: c.city },
      { name: "geo.position", content: `${c.lat};${c.lng}` },
      { name: "ICBM", content: `${c.lat}, ${c.lng}` },
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "LocalBusiness",
              name: `Brew Model Management, ${c.city}`,
              description: c.description,
              url,
              telephone: "+27 79 020 6474",
              email: "info@brewmodels.com",
              image: SHARE_IMAGES.editorial,
              areaServed: c.areas.split(", ").map((area) => ({ "@type": "Place", name: area })),
              address: { "@type": "PostalAddress", addressLocality: c.city, addressCountry: "ZA" },
              geo: { "@type": "GeoCoordinates", latitude: c.lat, longitude: c.lng },
              openingHoursSpecification: [
                {
                  "@type": "OpeningHoursSpecification",
                  dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
                  opens: "09:00",
                  closes: "18:00",
                },
              ],
            },
            {
              "@type": "FAQPage",
              mainEntity: c.faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: "Modelling Agency in South Africa",
                  item: `${SITE}/modeling-agency-south-africa`,
                },
                { "@type": "ListItem", position: 3, name: `Modelling Agency in ${c.city}`, item: url },
              ],
            },
          ],
        }),
      },
    ],
  };
}

export function CityAgencyPage({ config: c, models }: { config: CityConfig; models: PublicModel[] }) {
  const board = models.filter((m) => m.location === c.city).slice(0, 12);
  return (
    <main className="mx-auto max-w-[1600px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
      <p className="brew-eyebrow text-muted-foreground">{c.city}, South Africa</p>
      <h1 className="brew-display mt-4 text-4xl md:text-7xl">Modelling Agency in {c.city}</h1>
      <p className="mt-8 max-w-3xl text-xl leading-relaxed md:text-2xl md:leading-[1.4]">{c.intro}</p>

      <div className="mt-16 grid gap-10 border-t border-border pt-12 md:grid-cols-3">
        {c.blocks.map((b) => (
          <div key={b.heading}>
            <h2 className="brew-display text-2xl">{b.heading}</h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{b.body}</p>
          </div>
        ))}
      </div>

      <section className="mt-20 border-t border-border pt-12">
        <h2 className="brew-display text-3xl md:text-4xl">Models based in {c.city}</h2>
        {board.length > 0 ? (
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
            {board.map((m) => (
              <ModelCard key={m.id} model={m} />
            ))}
          </div>
        ) : (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Our {c.city} board is being updated. Browse all{" "}
            <Link to="/models" className="underline">
              Brew models
            </Link>{" "}
            or send us your brief and we will put a shortlist together.
          </p>
        )}
      </section>

      <section className="mt-20 border-t border-border pt-12">
        <h2 className="brew-display text-3xl md:text-4xl">Questions about modelling in {c.city}</h2>
        <div className="mt-8 grid gap-8 md:grid-cols-2">
          {c.faqs.map((f) => (
            <div key={f.q}>
              <h3 className="text-lg font-medium">{f.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20 grid gap-8 border-t border-border pt-12 md:grid-cols-3">
        <div>
          <h2 className="brew-display text-2xl">{c.city} office</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{c.city}, South Africa</p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Working across {c.areas}.</p>
        </div>
        <div>
          <p className="brew-eyebrow text-muted-foreground">Contact</p>
          <p className="mt-4 text-sm">
            <a href="tel:+27790206474" className="hover:underline">+27 79 020 6474</a>
          </p>
          <p className="text-sm">
            <a href="mailto:info@brewmodels.com" className="hover:underline">info@brewmodels.com</a>
          </p>
        </div>
        <div>
          <p className="brew-eyebrow text-muted-foreground">Hours</p>
          <p className="mt-4 text-sm text-muted-foreground">Monday to Friday, 9am to 6pm</p>
        </div>
      </section>

      <section className="mt-20 border-t border-border pt-12">
        <h2 className="brew-display text-2xl">Upcoming castings in {c.city}</h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {c.city === "Cape Town" ? (
            <>
              Week of Fashion SS27 (12 to 17 October 2026) and ApaChi Fashion Week (7 November 2026) lead into summer campaign season. Read our{" "}
              <Link to="/blog/$slug" params={{ slug: "cape-town-summer-campaign-season-models" }} className="underline">
                Cape Town model castings guide
              </Link>
            </>
          ) : (
            <>
              SA Fashion Week AW27 runs 21 to 25 October 2026 at Hyde Park Corner. Read our{" "}
              <Link to="/blog/$slug" params={{ slug: "safw-aw27-johannesburg-model-casting-guide" }} className="underline">
                Johannesburg fashion week casting guide
              </Link>
            </>
          )}{" "}
          or see the full{" "}
          <Link to="/casting-calendar" className="underline">
            model casting calendar
          </Link>
          .
        </p>
      </section>

      <section className="mt-20 border-t border-border pt-12">
        <h2 className="brew-display text-2xl">Our other boards</h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Shooting in another city? See our{" "}
          <Link to={c.city === "Cape Town" ? "/modelling-agency-johannesburg" : "/modelling-agency-cape-town"} className="underline">
            modelling agency in {c.city === "Cape Town" ? "Johannesburg" : "Cape Town"}
          </Link>
          , the{" "}
          <Link to="/modeling-agency-south-africa" className="underline">
            full South Africa board
          </Link>{" "}
          or our{" "}
          <Link to="/modeling-agency-ghana" className="underline">
            model agency in Ghana
          </Link>
          . You can also browse{" "}
          <Link to="/models" className="underline">
            every Brew model
          </Link>{" "}
          or see our{" "}
          <Link to="/work" className="underline">
            recent work
          </Link>
          .
        </p>
      </section>

      <div className="mt-20 flex flex-col gap-3 border-t border-border pt-12 sm:flex-row sm:flex-wrap">
        <Link to="/book" className="inline-flex h-12 items-center justify-center bg-foreground px-8 brew-eyebrow text-background">
          Book a model in {c.city}
        </Link>
        <Link to="/become-a-model" className="inline-flex h-12 items-center justify-center border border-foreground px-8 brew-eyebrow">
          Apply to be scouted
        </Link>
        <Link to="/how-to-become-a-model" className="inline-flex h-12 items-center justify-center px-8 brew-eyebrow underline">
          How to become a model
        </Link>
        <Link to="/modeling-agency-south-africa" className="inline-flex h-12 items-center justify-center px-8 brew-eyebrow underline">
          All of South Africa
        </Link>
      </div>
    </main>
  );
}
