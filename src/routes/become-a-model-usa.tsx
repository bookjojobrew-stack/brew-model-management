import { shareImageMeta, SHARE_IMAGES } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { HREFLANG_LINKS } from "@/lib/hreflang";

const URL = "https://www.brewmodels.com/become-a-model-usa";
const TITLE = "How to Become a Model in the USA | Brew Model Management";
const DESCRIPTION =
  "Want to be a model in the US? Learn what agencies look for, how to take digitals, how to avoid modeling scams, and how to apply to Brew Model Management. New faces welcome.";

const CHECKLIST = [
  "A clear headshot taken in daylight, no makeup, no filters",
  "A full-length photo in fitted clothes, standing straight",
  "Your age, height and measurements",
  "Your city and state, and a way to contact you",
  "A parent or guardian's consent if you are under 18",
];

const FAQS = [
  {
    q: "How do I become a model in the US?",
    a: "Take simple, natural photos of yourself, then apply to agencies that represent models. Send a headshot, a full-length photo and your measurements. You do not need a professional portfolio or experience to start.",
  },
  {
    q: "Do I need experience to apply?",
    a: "No. New faces are welcome. Agencies look at your photos, your measurements and your attitude. Natural digitals are enough to begin.",
  },
  {
    q: "What is the age requirement for modeling in the US?",
    a: "There is no single age limit. Models start as teens and keep working into adulthood. If you are under 18 you need a parent or guardian to agree to your application. Rules for working minors, including work permits, vary by state, so check your state's labor department.",
  },
  {
    q: "Do I have to be a certain height or size?",
    a: "It depends on the work. Runway often asks for height minimums, while commercial, e-commerce, beauty and lifestyle jobs use a wide range of heights, sizes and ages. Apply whatever your look.",
  },
  {
    q: "Should I pay a modeling agency to sign me?",
    a: "Be careful. A legitimate agency earns commission from the work it finds you, not from signing you. Watch out for upfront fees, pressure to buy photos or classes from them, guaranteed work, or an agency that will not give you a written agreement. The US Federal Trade Commission warns about modeling scams.",
  },
  {
    q: "Does Brew Model Management charge models to join?",
    a: "Brew does not charge a registration fee to models outside Ghana. Every model gets a written agreement before signing, and you can ask any question first at info@brewmodels.com.",
  },
  {
    q: "Can I apply to Brew from the US?",
    a: "Yes, send an application through our Become a Model form with your photos and details. Our team reviews every application.",
  },
  {
    q: "What photos do I need?",
    a: "Two photos: a headshot facing the camera and a full-length photo. Use daylight, a plain background, hair away from your face, and no filters. A friend with a phone is enough.",
  },
];

export const Route = createFileRoute("/become-a-model-usa")({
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
    links: [{ rel: "canonical", href: URL }, ...HREFLANG_LINKS],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "FAQPage",
              mainEntity: FAQS.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: "https://www.brewmodels.com/" },
                { "@type": "ListItem", position: 2, name: "How to Become a Model in the USA", item: URL },
              ],
            },
          ],
        }),
      },
    ],
  }),
  component: BecomeAModelUsaPage,
});

function BecomeAModelUsaPage() {
  return (
    <main className="mx-auto max-w-[1600px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
      <p className="brew-eyebrow text-muted-foreground">For aspiring models in the USA</p>
      <h1 className="brew-display mt-4 text-4xl md:text-7xl">How to Become a Model in the USA</h1>
      <p className="mt-8 max-w-3xl text-xl leading-relaxed md:text-2xl md:leading-[1.4]">
        Brew Model Management welcomes new faces of every look, age and background. You do not need
        experience or a portfolio. Here is what agencies look for, how to avoid scams, and how to
        apply.
      </p>

      <div className="mt-16 flex flex-col gap-3 sm:flex-row">
        <Link
          to="/become-a-model"
          className="inline-flex h-12 items-center justify-center bg-foreground px-8 brew-eyebrow text-background"
        >
          Apply now
        </Link>
        <Link
          to="/how-to-become-a-model"
          className="inline-flex h-12 items-center justify-center border border-foreground px-8 brew-eyebrow"
        >
          Read the full guide
        </Link>
      </div>

      <section className="mt-20 border-t border-border pt-12">
        <h2 className="brew-display text-3xl md:text-4xl">What you need to apply</h2>
        <ul className="mt-8 grid max-w-3xl gap-3 text-sm leading-relaxed text-muted-foreground">
          {CHECKLIST.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </section>

      <div className="mt-20 grid gap-10 border-t border-border pt-12 md:grid-cols-3">
        <div>
          <h2 className="brew-display text-2xl">Models of all looks</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Fashion, commercial, beauty, e-commerce and lifestyle work all need different people.
            Every height, size, age and skin tone is welcome to apply.
          </p>
        </div>
        <div>
          <h2 className="brew-display text-2xl">No experience needed</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Natural photos from your phone are enough to start. Our team reviews every application
            and replies to you.
          </p>
        </div>
        <div>
          <h2 className="brew-display text-2xl">Spot a scam</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Never pay for representation, never feel pressured to buy photos or classes from the
            agency, and always get a written agreement before you sign.
          </p>
        </div>
      </div>

      <section className="mt-20 border-t border-border pt-12">
        <h2 className="brew-display text-3xl md:text-4xl">Questions from new models</h2>
        <div className="mt-8 grid gap-8 md:grid-cols-2">
          {FAQS.map((f) => (
            <div key={f.q}>
              <h3 className="text-lg font-medium">{f.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-20 flex flex-col gap-3 border-t border-border pt-12 sm:flex-row">
        <Link
          to="/become-a-model"
          className="inline-flex h-12 items-center justify-center bg-foreground px-8 brew-eyebrow text-background"
        >
          Apply to Brew
        </Link>
        <Link
          to="/how-to-become-a-model"
          className="inline-flex h-12 items-center justify-center border border-foreground px-8 brew-eyebrow"
        >
          How to become a model
        </Link>
      </div>
    </main>
  );
}
