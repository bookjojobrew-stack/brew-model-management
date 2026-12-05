import { shareImageMeta, SHARE_IMAGES } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { listPublicModels } from "@/lib/public.functions";
import { retryOnNetworkError } from "@/lib/loader-retry";
import type { PublicModel } from "@/lib/brew";


const URL = "https://www.brewmodels.com/how-to-become-a-model";
const TITLE = "How to Become a Model: A Step-by-Step Guide | Brew";
const DESCRIPTION =
  "How to become a model with or without experience: digitals, measurements, getting scouted, spotting a legit agency and applying to Brew.";
const STEPS = [
  {
    h: "1. Take simple digitals",
    p: "Agencies want natural photos, not heavy edits. Take a clear headshot and a full-length photo in daylight, with no filters, minimal makeup and fitted plain clothing. A phone camera is fine.",
  },
  {
    h: "2. Know your measurements",
    p: "Measure your height, bust or chest, waist, hips and shoe size. Add your hair and eye colour. Accurate numbers help agencies match you to the right clients.",
  },
  {
    h: "3. Choose a real agency",
    p: "A legitimate agency earns commission from paid work you book. It should never ask you to pay to join, register or be seen. Check the agency's website, models and social accounts before you apply.",
  },
  {
    h: "4. Apply online",
    p: "Submit your digitals, age, measurements and contact details. At Brew this takes a few minutes, with no fees for models applying outside Ghana.",
  },
  {
    h: "5. Build your portfolio",
    p: "Once represented, your agency arranges test shoots and your first jobs, and helps you build a portfolio that works for campaigns, editorial, commercials and runway.",
  },
];

const SCOUTING_METHODS = [
  {
    h: "Instagram and social media",
    p: "We watch tags like #BrewModels and #AccraModels, and we read direct messages. Tag us in clear, unedited photos and keep your profile public so a scout can see your work. Most of our new faces are first noticed online.",
  },
  {
    h: "Open calls and referrals",
    p: "We hold open calls in Accra, Cape Town and Johannesburg, and we trust referrals from working models, photographers and stylists. A recommendation from someone already in the industry goes a long way.",
  },
  {
    h: "Apply directly",
    p: "You do not need to wait to be found. Our Become a Model form is open every day, and every application is reviewed by our team.",
  },
];

const FAQS = [
  {
    q: "How to become a model",
    a: "Start with simple, unedited digitals in daylight, know your measurements, and apply to a legitimate agency that does not charge you to join. Brew reviews applications from Accra, Cape Town and Johannesburg; fees only apply to models applying or working in Ghana.",
  },
  {
    q: "How to become a model with no experience",
    a: "You can. Many of our models were new faces with no previous jobs. We look at your potential, your digitals and your commitment, not a resume. Clear photos and accurate measurements are enough to begin.",
  },
  {
    q: "How to get signed by a modeling agency",
    a: "Get signed by sending digitals and measurements to an agency you have researched. A real agency replies, meets you, and takes you on without an upfront fee. Beware of anyone who asks you to pay to be seen.",
  },
  {
    q: "How to get discovered as a model",
    a: "Get discovered by making yourself easy to find. Post clear, natural photos, tag your city and agencies, keep your social profiles public, and apply directly so a scout can reach you.",
  },
  {
    q: "How to get scouted as a model on Instagram",
    a: "Post clean headshots and full-length photos in good light, use tags like #BrewModels and your city, and keep your profile public. Avoid heavy filters. A scout looks for a clear, honest sense of how you really look.",
  },
  {
    q: "How to get discovered as a model on social media",
    a: "Treat your social profiles as a lightweight portfolio. Show your face and full length, vary your outfits and backgrounds, and link the same photos in your application so an agency can match you quickly.",
  },
  {
    q: "What is a modeling scout",
    a: "A modeling scout finds new faces for an agency. They watch social media, attend events, and read applications. At Brew, our scouting team reviews every Become a Model submission in person.",
  },
  {
    q: "How to find modeling jobs",
    a: "Once signed, your agency brings jobs to you. Brew matches models to campaigns, editorials, commercials and runway work in Ghana and South Africa, and contacts you with brief, dates and pay.",
  },
  {
    q: "How to audition for a modeling agency",
    a: "Bring or send your digitals, know your measurements, and dress simply in fitted plain clothing. Be on time, polite, and open to feedback. There is no fee to audition with a legitimate agency.",
  },
  {
    q: "What to wear to a modeling agency audition",
    a: "Wear fitted, plain clothing that shows your shape: a simple top, jeans or fitted trousers, and clean shoes. Avoid logos, heavy makeup, and big accessories. We want to see the real you.",
  },
  {
    q: "Do I have to pay to join Brew Model Management?",
    a: "Brew Model Management does not charge any fees to models applying from outside Ghana, including South Africa and international applicants. Fees only apply to models applying in Ghana or working in Ghana.",
  },
  {
    q: "Can men apply?",
    a: "Yes. We represent women, men and new faces in Accra, Cape Town and Johannesburg across commercial, editorial, runway and fitness work.",
  },
];

export const Route = createFileRoute("/how-to-become-a-model")({
  loader: () => retryOnNetworkError(() => listPublicModels()),
  head: () => ({
    meta: [
      ...shareImageMeta(SHARE_IMAGES.application),
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "article" },
      { property: "og:url", content: URL },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "HowTo",
              name: "How to become a model",
              description: DESCRIPTION,
              step: STEPS.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.h, text: s.p })),
            },
            {
              "@type": "FAQPage",
              mainEntity: FAQS.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ],
        }),
      },
    ],
  }),
  component: GuidePage,
});

function GuidePage() {
  const models = (Route.useLoaderData() ?? []) as PublicModel[];
  const byCity = (city: string) => models.filter((m) => m.location === city).slice(0, 4);
  const cityPicks = [
    { city: "Accra", to: "/modeling-agency-ghana" as const, label: "Modelling agency in Ghana" },
    { city: "Cape Town", to: "/modelling-agency-cape-town" as const, label: "Modelling agency in Cape Town" },
    { city: "Johannesburg", to: "/modelling-agency-johannesburg" as const, label: "Modelling agency in Johannesburg" },
  ];
  const newFaces = models.filter((m) => m.new_face).slice(0, 6);

  return (
    <main className="mx-auto max-w-[1100px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
      <p className="brew-eyebrow text-muted-foreground">Guide</p>
      <h1 className="brew-display mt-4 text-4xl md:text-7xl">How to Become a Model</h1>
      <p className="mt-8 max-w-3xl text-xl leading-relaxed md:text-2xl md:leading-[1.4]">
        Starting out in{" "}
        <Link to="/modeling-agency-ghana" className="underline">Accra</Link>,{" "}
        <Link to="/modelling-agency-cape-town" className="underline">Cape Town</Link> or{" "}
        <Link to="/modelling-agency-johannesburg" className="underline">Johannesburg</Link>? Here is
        what agencies look for and how to get signed, step by step. You can also browse the{" "}
        <Link to="/models" className="underline">Brew model directory</Link> to see the kind of
        portfolios we build.
      </p>
      <p className="mt-6 brew-eyebrow text-muted-foreground">
        Brew takes no fees from models applying outside Ghana. Fees only apply to models applying or working in Ghana.
      </p>

      <ol className="mt-16 space-y-10 border-t border-border pt-12">
        {STEPS.map((s) => (
          <li key={s.h}>
            <h2 className="brew-display text-2xl md:text-3xl">{s.h}</h2>
            <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">{s.p}</p>
          </li>
        ))}
      </ol>

      <section className="mt-20 border-t border-border pt-12">
        <h2 className="brew-display text-3xl md:text-4xl">Getting scouted</h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
          You do not have to wait to be discovered. Here is how Brew finds new faces in{" "}
          <Link to="/modeling-agency-ghana" className="underline">Accra</Link>,{" "}
          <Link to="/modelling-agency-cape-town" className="underline">Cape Town</Link> and{" "}
          <Link to="/modelling-agency-johannesburg" className="underline">Johannesburg</Link>, and
          how to make yourself easy to spot. Many of the faces on our{" "}
          <Link to="/models" className="underline">model board</Link> started exactly this way.
        </p>
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          {SCOUTING_METHODS.map((m) => (
            <div key={m.h}>
              <h3 className="text-lg font-medium">{m.h}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{m.p}</p>
            </div>
          ))}
        </div>
        <div className="mt-8">
          <Link to="/become-a-model" className="inline-flex h-12 items-center justify-center bg-foreground px-8 brew-eyebrow text-background">
            Apply to be scouted
          </Link>
        </div>
      </section>

      <section className="mt-20 border-t border-border pt-12">
        <h2 className="brew-display text-3xl md:text-4xl">Common questions</h2>
        <div className="mt-8 grid gap-x-10 gap-y-8 md:grid-cols-2">
          {FAQS.map((f) => (
            <div key={f.q}>
              <h3 className="text-lg font-medium">{f.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      {newFaces.length > 0 && (
        <section className="mt-20 border-t border-border pt-12">
          <h2 className="brew-display text-3xl md:text-4xl">New faces to study</h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
            These models joined Brew as new faces. Open a profile to see the measurements, digitals
            and portfolio an agency works from.
          </p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
            {newFaces.map((m) => (
              <Link key={m.id} to="/models/$slug" params={{ slug: m.slug }} className="brew-eyebrow underline">
                {m.name}, {m.location}
              </Link>
            ))}
          </div>
        </section>
      )}
      <section className="mt-20 border-t border-border pt-12">
        <h2 className="brew-display text-2xl">Applying from another country?</h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Country guides for new models:
        </p>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
          <Link to="/become-a-model-uk" className="brew-eyebrow underline">United Kingdom</Link>
          <Link to="/become-a-model-usa" className="brew-eyebrow underline">United States</Link>
          <Link to="/devenir-mannequin" className="brew-eyebrow underline">France</Link>
          <Link to="/como-ser-modelo" className="brew-eyebrow underline">España</Link>
          <Link to="/diventare-modello" className="brew-eyebrow underline">Italia</Link>
        </div>
      </section>      <section className="mt-20 border-t border-border pt-12">
        <h2 className="brew-display text-2xl">Find us in your city</h2>
        <div className="mt-8 grid gap-10 md:grid-cols-3">
          {cityPicks.map((c) => {
            const picks = byCity(c.city);
            return (
              <div key={c.city}>
                <h3 className="text-lg font-medium">
                  <Link to={c.to} className="underline">{c.label}</Link>
                </h3>
                {picks.length > 0 ? (
                  <ul className="mt-3 space-y-1">
                    {picks.map((m) => (
                      <li key={m.id}>
                        <Link to="/models/$slug" params={{ slug: m.slug }} className="text-sm text-muted-foreground underline">
                          {m.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm text-muted-foreground">
                    Board in progress. See all{" "}
                    <Link to="/models" className="underline">Brew models</Link>.
                  </p>
                )}
              </div>
            );
          })}
        </div>
        <p className="mt-8 text-sm text-muted-foreground">
          Browse the full{" "}
          <Link to="/models" className="underline">model directory</Link>, see recent{" "}
          <Link to="/work" className="underline">campaigns and editorials</Link>, or{" "}
          <Link to="/book" className="underline">book a model</Link>.
        </p>
      </section>

      <div className="mt-16">
        <Link to="/become-a-model" className="inline-flex h-12 items-center justify-center bg-foreground px-8 brew-eyebrow text-background">
          Apply now
        </Link>
      </div>
    </main>
  );
}
