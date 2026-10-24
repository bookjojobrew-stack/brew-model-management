import { shareImageMeta, SHARE_IMAGES, AGENCY_LOGO, AGENCY_SOCIALS } from "@/lib/seo";
import { retryOnNetworkError } from "@/lib/loader-retry";
import { Await, createFileRoute, Link } from "@tanstack/react-router";
import { getHomeContent } from "@/lib/public.functions";
import { WorkCard } from "@/routes/work";
import type { WorkProject } from "@/lib/work";
import heroVideo from "@/assets/hero.mp4.asset.json";
import aboutBrew from "@/assets/about-brew.jpg.asset.json";

import { Reveal } from "@/components/site/Reveal";

type HomeContent = Awaited<ReturnType<typeof getHomeContent>>;
const EMPTY_HOME: HomeContent = { board: [], newFaces: [], work: [] };

const SITE = "https://www.brewmodels.com";
const HOME_TITLE = "Modeling Agency in Ghana & South Africa | Brew Model Management";
const HOME_DESCRIPTION =
  "Brew Model Management is a modeling agency in Accra, Ghana, and Cape Town and Johannesburg, South Africa, representing women, men and new faces. View the board or book a model.";

/** Shared agency details, used for LocalBusiness data across the site. */
export const AGENCY_BRANCHES = [
  {
    "@type": "LocalBusiness",
    "@id": `${SITE}/#accra`,
    name: "Brew Model Management, Accra",
    url: `${SITE}/modeling-agency-ghana`,
    telephone: "+233 53 557 7736",
    email: "info@brewmodels.com",
    image: SHARE_IMAGES.editorial,
    areaServed: { "@type": "Country", name: "Ghana" },
    address: {
      "@type": "PostalAddress",
      streetAddress: "Untamed Empire, Spintex Road",
      addressLocality: "Accra",
      addressCountry: "GH",
    },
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
    "@type": "LocalBusiness",
    "@id": `${SITE}/#cape-town`,
    name: "Brew Model Management, Cape Town",
    url: `${SITE}/modelling-agency-cape-town`,
    telephone: "+27 66 200 2161",
    email: "info@brewmodels.com",
    image: SHARE_IMAGES.editorial,
    areaServed: { "@type": "Country", name: "South Africa" },
    address: { "@type": "PostalAddress", addressLocality: "Cape Town", addressCountry: "ZA" },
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
    "@type": "LocalBusiness",
    "@id": `${SITE}/#johannesburg`,
    name: "Brew Model Management, Johannesburg",
    url: `${SITE}/modelling-agency-johannesburg`,
    telephone: "+27 66 200 2161",
    email: "info@brewmodels.com",
    image: SHARE_IMAGES.editorial,
    areaServed: { "@type": "Country", name: "South Africa" },
    address: { "@type": "PostalAddress", addressLocality: "Johannesburg", addressCountry: "ZA" },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "09:00",
        closes: "18:00",
      },
    ],
  },
];

/** Location meta tags reused on the pages that serve both markets. */
export const LOCATION_META = [
  { name: "geo.region", content: "GH-AA" },
  { name: "geo.placename", content: "Accra, Ghana" },
  { name: "geo.position", content: "5.6037;-0.1870" },
  { name: "ICBM", content: "5.6037, -0.1870" },
  { name: "geo.region", content: "ZA-WC" },
  { name: "geo.placename", content: "Cape Town, South Africa" },
  { name: "geo.region", content: "ZA-GP" },
  { name: "geo.placename", content: "Johannesburg, South Africa" },
];

export const Route = createFileRoute("/")({
  // Not awaited: the hero renders straight away and the sections stream in once ready.
  loader: () => ({
    content: retryOnNetworkError(() => getHomeContent()).catch((error: unknown) => {
      console.error("Home content failed to load", error);
      return EMPTY_HOME;
    }),
  }),
  head: () => ({
    meta: [
      ...shareImageMeta(SHARE_IMAGES.editorial),
      { title: HOME_TITLE },
      { name: "description", content: HOME_DESCRIPTION },
      {
        name: "google-site-verification",
        content: "yzvcPR2QBU3H5zCKMlW9Uf5CFb9oWD78Nn5o1IUeK-Q",
      },
      {
        name: "google-site-verification",
        content: "jHcKXbEKK---bAbz9Bf4R-3Zo8scI9RfFwoKQpYKmuY",
      },
      { property: "og:title", content: HOME_TITLE },
      { property: "og:description", content: HOME_DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE}/` },
      { property: "og:locale", content: "en_GH" },
      { property: "og:locale:alternate", content: "en_ZA" },
      { name: "twitter:card", content: "summary_large_image" },
      ...LOCATION_META,
    ],
    links: [{ rel: "canonical", href: `${SITE}/` }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              "@id": `${SITE}/#organization`,
              name: "Brew Model Management",
              alternateName: "Prime Model Management",
              logo: AGENCY_LOGO,
              sameAs: AGENCY_SOCIALS,
              url: `${SITE}/`,
              email: "info@brewmodels.com",
              image: SHARE_IMAGES.editorial,
              telephone: "+233 53 557 7736",
              areaServed: [
                { "@type": "Country", name: "Ghana" },
                { "@type": "Country", name: "South Africa" },
              ],
              department: AGENCY_BRANCHES.map((b) => ({ "@id": b["@id"] })),
            },
            ...AGENCY_BRANCHES,
            {
              "@type": "WebSite",
              "@id": `${SITE}/#website`,
              url: `${SITE}/`,
              name: "Brew Model Management",
              publisher: { "@id": `${SITE}/#organization` },
            },
          ],
        }),
      },
    ],
  }),
  component: Home,
});

function Home() {
  const { content } = Route.useLoaderData();

  return (
    <main>
      {/* HERO */}
      <section className="relative min-h-[55svh] w-full overflow-hidden bg-ink text-paper">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url(/models/hero.jpg)" }}
        />
        <video
          src={heroVideo.url}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/models/hero.jpg"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover motion-reduce:hidden"
        />
        {/* subtle dark overlay for text legibility, stronger toward the bottom */}
        <div className="absolute inset-0 bg-gradient-to-b from-ink/40 via-ink/30 to-ink/70" />
        <div className="relative mx-auto flex min-h-[55svh] max-w-[1600px] flex-col justify-end px-5 pb-16 pt-32 md:px-10 md:pb-20">
          <div className="brew-fade-up">
            <p className="brew-eyebrow opacity-70">Accra, Cape Town, Johannesburg</p>
            <h1 className="brew-display mt-5 text-[3rem] leading-[0.9] sm:text-[4.5rem] md:text-[7rem] lg:text-[9rem]">
              Models.
              <br />
              Talent.
              <br />
              Vision.
            </h1>
            <p className="mt-6 max-w-md text-sm opacity-80 md:text-base">
              Representing distinctive talent from Africa to the world.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/models"
                className="inline-flex h-12 items-center justify-center bg-paper px-8 brew-eyebrow text-ink transition-opacity hover:opacity-85"
              >
                View Models
              </Link>
              <Link
                to="/book"
                className="inline-flex h-12 items-center justify-center border border-paper px-8 brew-eyebrow text-paper transition-colors hover:bg-paper hover:text-ink"
              >
                Book a Model
              </Link>
              <Link
                to="/become-a-model"
                className="inline-flex h-12 items-center justify-center border border-paper px-8 brew-eyebrow text-paper transition-colors hover:bg-paper hover:text-ink"
              >
                Become a Model
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* MODELS GALLERY, fully database driven: add or edit models in the admin dashboard */}
      <section className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-32">
        <Reveal className="flex items-end justify-between gap-6">
          <h2 className="brew-display text-3xl md:text-6xl">Models</h2>
          <Link to="/models" className="brew-eyebrow whitespace-nowrap hover:underline">
            All Models →
          </Link>
        </Reveal>

        <Await promise={content} fallback={<ModelGridPlaceholder />}>
          {({ board: boardModels }) => (
            <div className="mt-12 grid grid-cols-2 items-start gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
              {boardModels.map((model, i) => {
                return (
                  <Reveal key={model.id} delay={(i % 4) * 80}>
                    {
                      <Link
                        to="/models/$slug"
                        params={{ slug: model.slug }}
                        className="group block"
                      >
                        <div className="aspect-[3/4] w-full overflow-hidden bg-muted">
                          {model.cover_image ? (
                            <img
                              src={model.cover_image}
                              alt={`${model.name}, ${model.categories[0] ?? "model"} represented by Brew Model Management in ${model.location}`}
                              loading={i < 4 ? "eager" : "lazy"}
                              decoding="async"
                              className="block h-full w-full object-contain"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center brew-eyebrow text-muted-foreground">
                              No image
                            </div>
                          )}
                        </div>
                        <h3 className="brew-display mt-3 text-lg tracking-tight">{model.name}</h3>
                        <p className="brew-eyebrow mt-1 text-muted-foreground">
                          {[model.categories[0], model.location].filter(Boolean).join(" · ")}
                          {model.height ? ` · ${model.height}` : ""}
                        </p>
                      </Link>
                    }
                  </Reveal>
                );
              })}
            </div>
          )}
        </Await>
      </section>

      {/* OUR WORK PREVIEW, managed from the admin dashboard */}
      <Await promise={content} fallback={null}>
        {({ work }) => {
          const highlightedWork = work as WorkProject[];
          return (
            highlightedWork.length > 0 && (
              <section className="border-t border-border">
                <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-32">
                  <Reveal className="flex items-end justify-between gap-6">
                    <div>
                      <p className="brew-eyebrow text-muted-foreground">Selected Projects</p>
                      <h2 className="brew-display mt-5 text-3xl md:text-6xl">Our Work</h2>
                    </div>
                    <Link to="/work" className="brew-eyebrow whitespace-nowrap hover:underline">
                      View All Work →
                    </Link>
                  </Reveal>

                  <div className="mt-12 grid gap-x-6 gap-y-12 md:grid-cols-2">
                    {highlightedWork.map((project, i) => (
                      <Reveal key={project.id} delay={(i % 2) * 80}>
                        <WorkCard project={project} />
                      </Reveal>
                    ))}
                  </div>

                  <Reveal className="mt-12">
                    <Link
                      to="/work"
                      className="inline-flex h-12 items-center justify-center border border-foreground px-8 brew-eyebrow transition-colors hover:bg-foreground hover:text-background"
                    >
                      View All Work
                    </Link>
                  </Reveal>
                </div>
              </section>
            )
          );
        }}
      </Await>

      {/* NEW FACES */}
      <section className="bg-ink text-paper">
        <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-32">
          <Reveal>
            <p className="brew-eyebrow opacity-50">Newly Discovered</p>
            <h2 className="brew-display mt-5 text-4xl md:text-7xl">New Faces</h2>
          </Reveal>

          <Await
            promise={content}
            fallback={
              <div className="mt-12 grid grid-cols-2 items-start gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="aspect-[3/4] animate-pulse bg-paper/10" />
                ))}
              </div>
            }
          >
            {({ newFaces }) => (
              <div className="mt-12 grid grid-cols-2 items-start gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6">
                {Array.from({ length: 3 }).map((_, i) => {
                  const model = newFaces[i];
                  return (
                    <Reveal key={model?.id ?? `nf-empty-${i}`} delay={i * 80}>
                      {model ? (
                        <Link
                          to="/models/$slug"
                          params={{ slug: model.slug }}
                          className="group block"
                        >
                          <div className="overflow-hidden bg-paper/10">
                            {model.cover_image && (
                              <img
                                src={model.cover_image}
                                alt={`${model.name}, new face at Brew Model Management, ${model.location}`}
                                loading="lazy"
                                decoding="async"
                                className="block h-auto w-full"
                              />
                            )}
                          </div>
                          <h3 className="brew-display mt-3 text-lg">{model.name}</h3>
                          <p className="brew-eyebrow mt-1 opacity-60">
                            {model.categories[0]} | {model.location}
                          </p>
                        </Link>
                      ) : (
                        <div className="block">
                          <div className="flex aspect-[3/4] items-center justify-center bg-paper/10 brew-eyebrow opacity-30">
                            New face
                          </div>
                          <h3 className="brew-display mt-3 text-lg opacity-30">&nbsp;</h3>
                          <p className="brew-eyebrow mt-1 opacity-30">Soon</p>
                        </div>
                      )}
                    </Reveal>
                  );
                })}
              </div>
            )}
          </Await>

          <Reveal className="mt-12">
            <Link
              to="/models"
              search={{ filter: "New Faces" }}
              className="brew-eyebrow border-b border-paper/40 pb-2 hover:border-paper"
            >
              Meet our new faces →
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ABOUT */}
      <section className="mx-auto grid max-w-[1600px] gap-10 px-5 py-20 md:grid-cols-2 md:items-center md:px-10 md:py-32">
        <Reveal>
          <img
            src={aboutBrew.url}
            alt="Brew Model Management talent in a monochrome studio portrait"
            width={1920}
            height={1162}
            loading="lazy"
            decoding="async"
            className="w-full object-cover"
          />
        </Reveal>
        <Reveal delay={120}>
          <h2 className="brew-eyebrow text-muted-foreground">About Brew</h2>
          <p className="mt-6 text-xl leading-relaxed md:text-3xl md:leading-[1.35]">
            Brew Model Management is a contemporary model management agency representing distinctive
            talent across Ghana, South Africa and international markets.
          </p>
          <Link
            to="/about"
            className="mt-10 inline-block brew-eyebrow border-b border-foreground/40 pb-2 hover:border-foreground"
          >
            About Brew →
          </Link>
        </Reveal>
      </section>

      {/* LOCATIONS */}
      <section className="border-y border-border">
        <div className="mx-auto grid max-w-[1600px] md:grid-cols-3">
          {[
            {
              city: "Accra",
              country: "Ghana",
              to: "/modeling-agency-ghana" as const,
              anchor: "Model agencies in Ghana",
              blurb:
                "Brew Model Management is one of the leading model agencies in Ghana, representing women, men and new faces in Accra.",
            },
            {
              city: "Cape Town",
              country: "South Africa",
              to: "/modelling-agency-cape-town" as const,
              anchor: "Modelling agency in Cape Town",
              blurb:
                "Our Cape Town board covers campaigns, editorial, commercials and runway across the Western Cape.",
            },
            {
              city: "Johannesburg",
              country: "South Africa",
              to: "/modelling-agency-johannesburg" as const,
              anchor: "Modelling agency in Johannesburg",
              blurb:
                "Our Johannesburg board serves brands, agencies and productions working across Gauteng.",
            },
          ].map((loc, i) => (
            <div
              key={loc.city}
              className={`px-5 py-16 md:px-10 md:py-28 ${i < 2 ? "md:border-r md:border-border" : ""}`}
            >
              <Reveal>
                <p className="brew-eyebrow text-muted-foreground">Office 0{i + 1}</p>
                <h2 className="brew-display mt-5 text-4xl md:text-6xl">
                  {loc.city.toUpperCase()}, {loc.country.toUpperCase()}
                </h2>
                <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground">
                  {loc.blurb}
                </p>
                <Link to={loc.to} className="mt-6 inline-block brew-eyebrow underline">
                  {loc.anchor}
                </Link>
              </Reveal>
            </div>
          ))}
        </div>
      </section>

      {/* SOCIAL */}
      <section className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-24">
        <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 className="brew-display text-3xl md:text-5xl">Follow Brew</h2>
          <p className="max-w-md text-sm text-muted-foreground">
            Campaigns, castings and new faces, first on Instagram and TikTok.
          </p>
        </Reveal>
      </section>

      {/* FINAL CTA */}
      <section className="bg-ink text-paper">
        <div className="mx-auto max-w-[1600px] px-5 py-24 md:px-10 md:py-40">
          <Reveal>
            <h2 className="brew-display text-4xl md:text-8xl">Looking for talent?</h2>
            <p className="mt-6 max-w-lg text-sm opacity-70 md:text-base">
              Book a model for your next campaign, editorial, commercial or production.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/book"
                className="inline-flex h-12 items-center justify-center bg-paper px-8 brew-eyebrow text-ink transition-opacity hover:opacity-85"
              >
                Book a Model
              </Link>
              <Link
                to="/become-a-model"
                className="inline-flex h-12 items-center justify-center border border-paper px-8 brew-eyebrow text-paper transition-colors hover:bg-paper hover:text-ink"
              >
                Become a Model
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}

/** Holds the grid's space while the board loads, so the page does not jump. */
function ModelGridPlaceholder() {
  return (
    <div
      aria-hidden="true"
      className="mt-12 grid grid-cols-2 items-start gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4"
    >
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i}>
          <div className="aspect-[3/4] w-full animate-pulse bg-muted" />
          <div className="mt-3 h-5 w-2/3 animate-pulse bg-muted" />
          <div className="mt-2 h-3 w-1/2 animate-pulse bg-muted" />
        </div>
      ))}
    </div>
  );
}
