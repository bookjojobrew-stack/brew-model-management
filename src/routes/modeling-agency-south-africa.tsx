import { shareImageMeta, SHARE_IMAGES } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { listPublicModels } from "@/lib/public.functions";
import { ModelCard } from "@/components/site/ModelCard";
import type { PublicModel } from "@/lib/brew";

const URL = "https://www.brewmodels.com/modeling-agency-south-africa";
const TITLE = "Modelling Agency in South Africa | Brew Model Management";
const DESCRIPTION =
  "Brew Model Management is a modelling agency (modeling agency) in Cape Town and Johannesburg, South Africa, representing women, men and new faces. Apply for free or book a model.";

const FAQS = [
  {
    q: "Do you charge models to join in South Africa?",
    a: "No. For models in South Africa, Brew Model Management does not charge an application or registration fee. Legitimate agencies earn commission from paid bookings, not from signing models. Fees only apply to models applying or working in Ghana.",
  },
  {
    q: "How do I join a modelling agency in South Africa?",
    a: "Apply online through our Become a Model form with a clear headshot, a full-length photo, your age and measurements. Every application is reviewed by our scouting team, and you can apply any time without waiting for an open call.",
  },
  {
    q: "Is Brew Model Management a legit modelling agency?",
    a: "You should always check. Ask any agency for a written agreement before you sign, know every fee in advance, and be careful with promises of guaranteed work. Brew gives every model a written agreement, and you can reach our team at info@brewmodels.com or +27 79 020 6474 before you apply.",
  },
];

export const Route = createFileRoute("/modeling-agency-south-africa")({
  loader: () => listPublicModels(),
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
          "@graph": [
            {
              "@type": "LocalBusiness",
              name: "Brew Model Management, Cape Town and Johannesburg",
              description: DESCRIPTION,
              url: URL,
              areaServed: { "@type": "Country", name: "South Africa" },
              telephone: "+27 79 020 6474",
              email: "info@brewmodels.com",
              image: SHARE_IMAGES.editorial,
              address: {
                "@type": "PostalAddress",
                addressLocality: "Cape Town",
                addressCountry: "ZA",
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
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Home",
                  item: "https://www.brewmodels.com/",
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: "Modelling Agency in South Africa",
                  item: URL,
                },
              ],
            },
          ],
        }),
      },
    ],
  }),
  component: SouthAfricaPage,
});

function SouthAfricaPage() {
  const models = (Route.useLoaderData() ?? []) as PublicModel[];
  const cpt = models.filter((m) => m.location === "Cape Town").slice(0, 8);
  const jhb = models.filter((m) => m.location === "Johannesburg").slice(0, 8);

  return (
    <main className="mx-auto max-w-[1600px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
      <p className="brew-eyebrow text-muted-foreground">Cape Town and Johannesburg, South Africa</p>
      <h1 className="brew-display mt-4 text-4xl md:text-7xl">Modelling Agency in South Africa</h1>
      <p className="mt-8 max-w-3xl text-xl leading-relaxed md:text-2xl md:leading-[1.4]">
        Brew Model Management represents models in Cape Town and Johannesburg for the campaigns,
        editorials, catalogue shoots and runway shows produced across South Africa. Our board covers
        women, men and new faces of every look and background, with digitals, measurements and
        availability kept current.
      </p>

      <div className="mt-16 grid gap-10 border-t border-border pt-12 md:grid-cols-3">
        <div>
          <h2 className="brew-display text-2xl">Booking models in Cape Town</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Cape Town is one of the busiest production seasons in the world. Send your dates,
            location, usage and budget and we return a shortlist with rates, availability and full
            model packages.
          </p>
        </div>
        <div>
          <h2 className="brew-display text-2xl">Scouting new faces</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            We scout across Cape Town, Johannesburg and Durban. Applying is free: submit natural
            digitals, your measurements and contact details, and our team reviews every application.
          </p>
        </div>
        <div>
          <h2 className="brew-display text-2xl">Three cities, one agency</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            With boards in Accra, Cape Town and Johannesburg, we move talent between Ghana, South Africa and
            international markets, building portfolios that work across regions.
          </p>
        </div>
      </div>

      {cpt.length > 0 && (
        <section className="mt-20 border-t border-border pt-12">
          <h2 className="brew-display text-3xl md:text-4xl">Models based in Cape Town</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
            {cpt.map((m) => (
              <ModelCard key={m.id} model={m} />
            ))}
          </div>
        </section>
      )}

      {jhb.length > 0 && (
        <section className="mt-20 border-t border-border pt-12">
          <h2 className="brew-display text-3xl md:text-4xl">Models based in Johannesburg</h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Our Johannesburg board represents women, men and new faces for campaigns, editorial,
            runway and commercial work across Gauteng.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
            {jhb.map((m) => (
              <ModelCard key={m.id} model={m} />
            ))}
          </div>
        </section>
      )}

      <section className="mt-20 border-t border-border pt-12">
        <h2 className="brew-display text-3xl md:text-4xl">
          Questions about modelling agencies in South Africa
        </h2>
        <div className="mt-8 grid gap-8 md:grid-cols-2">
          {FAQS.map((f) => (
            <div key={f.q}>
              <h3 className="text-lg font-medium">{f.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20 grid gap-8 border-t border-border pt-12 md:grid-cols-3">
        <div>
          <h2 className="brew-display text-2xl">Cape Town and Johannesburg offices</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Cape Town and Johannesburg, South Africa
          </p>
        </div>
        <div>
          <p className="brew-eyebrow text-muted-foreground">Contact</p>
          <p className="mt-4 text-sm">
            <a href="tel:+27790206474" className="hover:underline">
              +27 79 020 6474
            </a>
          </p>
          <p className="text-sm">
            <a href="mailto:info@brewmodels.com" className="hover:underline">
              info@brewmodels.com
            </a>
          </p>
        </div>
        <div>
          <p className="brew-eyebrow text-muted-foreground">Hours</p>
          <p className="mt-4 text-sm text-muted-foreground">Monday to Friday, 9am to 6pm</p>
        </div>
      </section>

      <div className="mt-20 flex flex-col gap-3 border-t border-border pt-12 sm:flex-row">
        <Link
          to="/book"
          className="inline-flex h-12 items-center justify-center bg-foreground px-8 brew-eyebrow text-background"
        >
          Book a model in South Africa
        </Link>
        <Link
          to="/become-a-model"
          className="inline-flex h-12 items-center justify-center border border-foreground px-8 brew-eyebrow"
        >
          Apply to be scouted
        </Link>
        <Link
          to="/modelling-agency-cape-town"
          className="inline-flex h-12 items-center justify-center px-8 brew-eyebrow underline"
        >
          Cape Town agency
        </Link>
        <Link
          to="/modelling-agency-johannesburg"
          className="inline-flex h-12 items-center justify-center px-8 brew-eyebrow underline"
        >
          Johannesburg agency
        </Link>
        <Link
          to="/modeling-agency-ghana"
          className="inline-flex h-12 items-center justify-center px-8 brew-eyebrow underline"
        >
          Our Ghana board
        </Link>
      </div>
    </main>
  );
}
