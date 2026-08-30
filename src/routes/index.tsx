import { createFileRoute, Link } from "@tanstack/react-router";
import { listPublicModels } from "@/lib/public.functions";
import { ModelCard } from "@/components/site/ModelCard";
import { Reveal } from "@/components/site/Reveal";
import type { PublicModel } from "@/lib/brew";

export const Route = createFileRoute("/")({
  loader: () => listPublicModels(),
  head: () => ({
    meta: [
      { title: "Brew Model Management | Ghana & South Africa" },
      {
        name: "description",
        content:
          "Models. Talent. Vision. Brew Model Management represents distinctive talent from Accra and Cape Town to the world. View the board or book a model.",
      },
      { property: "og:title", content: "Brew Model Management | Ghana & South Africa" },
      {
        property: "og:description",
        content:
          "Models. Talent. Vision. Representing distinctive talent from Africa to the world.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  const models = (Route.useLoaderData() ?? []) as PublicModel[];
  const featured = models.filter((m) => m.featured).slice(0, 8);
  const board = featured.length ? featured : models.slice(0, 8);
  const newFaces = models.filter((m) => m.new_face).slice(0, 3);

  return (
    <main>
      {/* HERO */}
      <section className="relative min-h-[100svh] w-full overflow-hidden bg-ink text-paper">
        <img
          src="/models/hero.jpg"
          alt="Editorial fashion photograph of a Brew Model Management model in couture"
          width={1600}
          height={1920}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-ink/30" />
        <div className="relative mx-auto flex min-h-[100svh] max-w-[1600px] flex-col justify-end px-5 pb-16 pt-32 md:px-10 md:pb-20">
          <div className="brew-fade-up">
            <p className="brew-eyebrow opacity-70">Accra — Cape Town</p>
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
            </div>
          </div>
        </div>
      </section>

      {/* MODELS GALLERY — each image is editable in the visual editor */}
      <section className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-32">
        <Reveal className="flex items-end justify-between gap-6">
          <h2 className="brew-display text-3xl md:text-6xl">Models</h2>
          <Link to="/models" className="brew-eyebrow whitespace-nowrap hover:underline">
            All Models →
          </Link>
        </Reveal>

        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
          <Reveal>
            <div className="aspect-[3/4] w-full overflow-hidden bg-muted">
              <img
                src="/models/aya.jpg"
                alt="Brew Model Management model in editorial portrait"
                className="h-full w-full object-cover transition-transform duration-[1200ms] hover:scale-[1.04]"
              />
            </div>
            <h3 className="brew-display mt-3 text-lg tracking-tight">Houda</h3>
            <p className="brew-eyebrow mt-1 text-muted-foreground">Women · Accra</p>
          </Reveal>

          <Reveal delay={80}>
            <div className="aspect-[3/4] w-full overflow-hidden bg-muted">
              <img
                src="/models/esi.jpg"
                alt="Brew Model Management model in editorial portrait"
                className="h-full w-full object-cover transition-transform duration-[1200ms] hover:scale-[1.04]"
              />
            </div>
            <h3 className="brew-display mt-3 text-lg tracking-tight">Ayo</h3>
            <p className="brew-eyebrow mt-1 text-muted-foreground">Women · Accra</p>
          </Reveal>

          <Reveal delay={160}>
            <div className="aspect-[3/4] w-full overflow-hidden bg-muted">
              <img
                src="/models/naledi.jpg"
                alt="Brew Model Management model in editorial portrait"
                className="h-full w-full object-cover transition-transform duration-[1200ms] hover:scale-[1.04]"
              />
            </div>
            <h3 className="brew-display mt-3 text-lg tracking-tight">Elizabeth</h3>
            <p className="brew-eyebrow mt-1 text-muted-foreground">Women · Cape Town</p>
          </Reveal>

          <Reveal delay={240}>
            <div className="aspect-[3/4] w-full overflow-hidden bg-muted">
              <img
                src="/models/zuri.jpg"
                alt="Brew Model Management model in editorial portrait"
                className="h-full w-full object-cover transition-transform duration-[1200ms] hover:scale-[1.04]"
              />
            </div>
            <h3 className="brew-display mt-3 text-lg tracking-tight">Vincentia</h3>
            <p className="brew-eyebrow mt-1 text-muted-foreground">Women · Accra</p>
          </Reveal>

          <Reveal>
            <div className="aspect-[3/4] w-full overflow-hidden bg-muted">
              <img
                src="/models/kwesi.jpg"
                alt="Brew Model Management model in editorial portrait"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-[1200ms] hover:scale-[1.04]"
              />
            </div>
            <h3 className="brew-display mt-3 text-lg tracking-tight">Wayne</h3>
            <p className="brew-eyebrow mt-1 text-muted-foreground">Men · Accra</p>
          </Reveal>

          <Reveal delay={80}>
            <div className="aspect-[3/4] w-full overflow-hidden bg-muted">
              <img
                src="/models/tebogo.jpg"
                alt="Brew Model Management model in editorial portrait"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-[1200ms] hover:scale-[1.04]"
              />
            </div>
            <h3 className="brew-display mt-3 text-lg tracking-tight">Arsen</h3>
            <p className="brew-eyebrow mt-1 text-muted-foreground">Men · Cape Town</p>
          </Reveal>

          <Reveal delay={160}>
            <div className="aspect-[3/4] w-full overflow-hidden bg-muted">
              <img
                src="/models/aya.jpg"
                alt="Brew Model Management model in editorial portrait"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-[1200ms] hover:scale-[1.04]"
              />
            </div>
            <h3 className="brew-display mt-3 text-lg tracking-tight">Model 07</h3>
            <p className="brew-eyebrow mt-1 text-muted-foreground">Women · Accra</p>
          </Reveal>

          <Reveal delay={240}>
            <div className="aspect-[3/4] w-full overflow-hidden bg-muted">
              <img
                src="/models/esi.jpg"
                alt="Brew Model Management model in editorial portrait"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-[1200ms] hover:scale-[1.04]"
              />
            </div>
            <h3 className="brew-display mt-3 text-lg tracking-tight">Model 08</h3>
            <p className="brew-eyebrow mt-1 text-muted-foreground">Women · Cape Town</p>
          </Reveal>

          <Reveal>
            <div className="aspect-[3/4] w-full overflow-hidden bg-muted">
              <img
                src="/models/naledi.jpg"
                alt="Brew Model Management model in editorial portrait"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-[1200ms] hover:scale-[1.04]"
              />
            </div>
            <h3 className="brew-display mt-3 text-lg tracking-tight">Model 09</h3>
            <p className="brew-eyebrow mt-1 text-muted-foreground">Women · Accra</p>
          </Reveal>

          <Reveal delay={80}>
            <div className="aspect-[3/4] w-full overflow-hidden bg-muted">
              <img
                src="/models/zuri.jpg"
                alt="Brew Model Management model in editorial portrait"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-[1200ms] hover:scale-[1.04]"
              />
            </div>
            <h3 className="brew-display mt-3 text-lg tracking-tight">Model 10</h3>
            <p className="brew-eyebrow mt-1 text-muted-foreground">Women · Cape Town</p>
          </Reveal>

          <Reveal delay={160}>
            <div className="aspect-[3/4] w-full overflow-hidden bg-muted">
              <img
                src="/models/kwesi.jpg"
                alt="Brew Model Management model in editorial portrait"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-[1200ms] hover:scale-[1.04]"
              />
            </div>
            <h3 className="brew-display mt-3 text-lg tracking-tight">Model 11</h3>
            <p className="brew-eyebrow mt-1 text-muted-foreground">Men · Accra</p>
          </Reveal>

          <Reveal delay={240}>
            <div className="aspect-[3/4] w-full overflow-hidden bg-muted">
              <img
                src="/models/tebogo.jpg"
                alt="Brew Model Management model in editorial portrait"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-[1200ms] hover:scale-[1.04]"
              />
            </div>
            <h3 className="brew-display mt-3 text-lg tracking-tight">Model 12</h3>
            <p className="brew-eyebrow mt-1 text-muted-foreground">Men · Cape Town</p>
          </Reveal>
        </div>
      </section>


      {/* NEW FACES */}
      <section className="bg-ink text-paper">
        <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-32">
          <Reveal>
            <p className="brew-eyebrow opacity-50">Newly Discovered</p>
            <h2 className="brew-display mt-5 text-4xl md:text-7xl">New Faces</h2>
          </Reveal>

          <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6">
            {newFaces.map((model, i) => (
              <Reveal key={model.id} delay={i * 80}>
                <Link to="/models/$slug" params={{ slug: model.slug }} className="group block">
                  <div className="aspect-[3/4] overflow-hidden bg-paper/10">
                    {model.cover_image && (
                      <img
                        src={model.cover_image}
                        alt={`${model.name}, new face at Brew Model Management, ${model.location}`}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-[1.04]"
                      />
                    )}
                  </div>
                  <h3 className="brew-display mt-3 text-lg">{model.name}</h3>
                  <p className="brew-eyebrow mt-1 opacity-60">
                    {model.categories[0]} | {model.location}
                  </p>
                </Link>
              </Reveal>
            ))}
          </div>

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
            src="/models/about.jpg"
            alt="Two Brew Model Management models walking in a minimal concrete space"
            width={1600}
            height={1008}
            loading="lazy"
            decoding="async"
            className="w-full object-cover"
          />
        </Reveal>
        <Reveal delay={120}>
          <p className="brew-eyebrow text-muted-foreground">About Brew</p>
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
        <div className="mx-auto grid max-w-[1600px] md:grid-cols-2">
          {[
            { city: "Accra", country: "Ghana" },
            { city: "Cape Town", country: "South Africa" },
          ].map((loc, i) => (
            <div
              key={loc.city}
              className={`px-5 py-16 md:px-10 md:py-28 ${i === 0 ? "md:border-r md:border-border" : ""}`}
            >
              <Reveal>
                <p className="brew-eyebrow text-muted-foreground">Office 0{i + 1}</p>
                <h3 className="brew-display mt-5 text-4xl md:text-6xl">
                  {loc.city.toUpperCase()} — {loc.country.toUpperCase()}
                </h3>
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
            Campaigns, castings and new faces — first on Instagram and TikTok.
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
            <Link
              to="/book"
              className="mt-10 inline-flex h-12 items-center justify-center bg-paper px-8 brew-eyebrow text-ink transition-opacity hover:opacity-85"
            >
              Book a Model
            </Link>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
