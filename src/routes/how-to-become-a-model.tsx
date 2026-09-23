import { createFileRoute, Link } from "@tanstack/react-router";

const URL = "https://www.brewmodels.com/how-to-become-a-model";
const TITLE = "How to Become a Model in Ghana and South Africa | Brew";
const DESCRIPTION =
  "A practical guide to becoming a model in Accra, Cape Town and Johannesburg: the photos you need, measurements, how agencies work, avoiding scams and how to apply to Brew Model Management for free.";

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
    p: "Submit your digitals, age, measurements and contact details. At Brew this takes a few minutes and is completely free.",
  },
  {
    h: "5. Build your portfolio",
    p: "Once represented, your agency arranges test shoots and your first jobs, and helps you build a portfolio that works for campaigns, editorial, commercials and runway.",
  },
];

const FAQS = [
  {
    q: "Do I need experience to become a model?",
    a: "No. Many of our models are new faces. We look at your potential, your digitals and your commitment.",
  },
  {
    q: "Is there a minimum height?",
    a: "Runway usually needs taller models, but commercial and editorial work suits a wide range of heights and looks. Apply and let the agency advise you.",
  },
  {
    q: "Do I have to pay to join Brew Model Management?",
    a: "No. Applying and joining are free. Be cautious of anyone who asks for an upfront fee.",
  },
  {
    q: "Can men apply?",
    a: "Yes. We represent women, men and new faces in Accra, Cape Town and Johannesburg.",
  },
];

export const Route = createFileRoute("/how-to-become-a-model")({
  head: () => ({
    meta: [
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
  return (
    <main className="mx-auto max-w-[1100px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
      <p className="brew-eyebrow text-muted-foreground">Guide</p>
      <h1 className="brew-display mt-4 text-4xl md:text-7xl">How to Become a Model</h1>
      <p className="mt-8 max-w-3xl text-xl leading-relaxed md:text-2xl md:leading-[1.4]">
        Starting out in Accra, Cape Town or Johannesburg? Here is what agencies look for and how to
        get signed, step by step.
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
        <h2 className="brew-display text-3xl md:text-4xl">Common questions</h2>
        <div className="mt-8 grid gap-8 md:grid-cols-2">
          {FAQS.map((f) => (
            <div key={f.q}>
              <h3 className="text-lg font-medium">{f.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20 border-t border-border pt-12">
        <h2 className="brew-display text-2xl">Find us in your city</h2>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
          <Link to="/modeling-agency-ghana" className="brew-eyebrow underline">Accra, Ghana</Link>
          <Link to="/modelling-agency-cape-town" className="brew-eyebrow underline">Cape Town</Link>
          <Link to="/modelling-agency-johannesburg" className="brew-eyebrow underline">Johannesburg</Link>
        </div>
      </section>

      <div className="mt-16">
        <Link to="/become-a-model" className="inline-flex h-12 items-center justify-center bg-foreground px-8 brew-eyebrow text-background">
          Apply for free
        </Link>
      </div>
    </main>
  );
}
