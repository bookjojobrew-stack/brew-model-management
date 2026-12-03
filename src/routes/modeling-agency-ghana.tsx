import { shareImageMeta, SHARE_IMAGES } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { contactSubmissionSchema } from "@/lib/submission-schemas";
import { listPublicModels, listPublicCastings } from "@/lib/public.functions";
import { ModelCard } from "@/components/site/ModelCard";
import { submitContactMessage } from "@/lib/submissions.functions";
import type { PublicModel } from "@/lib/brew";

const URL = "https://www.brewmodels.com/modeling-agency-ghana";
const TITLE = "Modelling Agencies in Ghana | Brew Model Management";
const DESCRIPTION =
  "Brew Model Management is a modelling agency in Accra. Apply as a model, book models for a campaign, or learn how to choose a legit modeling agency in Ghana.";

const AREAS = [
  { name: "Accra", detail: "Osu, East Legon, Airport Residential, Cantonments, Labadi" },
  { name: "Tema", detail: "Community districts, harbour and industrial campaigns" },
  { name: "Kumasi", detail: "Ashanti Region scouting and commercial bookings" },
  { name: "Takoradi", detail: "Western Region editorial and events work" },
  { name: "Cape Coast", detail: "Heritage, tourism and lifestyle productions" },
  { name: "Tamale", detail: "Northern Region scouting and brand activations" },
];

const CHECKLIST = [
  {
    title: "Ask for a written contract",
    text: "A real agency gives you the agreement in writing before you pay or sign anything. Read it, ask questions, and take advice if you are unsure.",
  },
  {
    title: "Know every fee up front",
    text: "Fees should be named, with the amount and what they cover. Be careful with any agency that is vague about money or asks you to pay for each booking or introduction.",
  },
  {
    title: "Expect no promises of work",
    text: "No agency can guarantee jobs or a fixed income. Be wary of anyone who does.",
  },
  {
    title: "Check who they work with",
    text: "Look for real clients, real campaigns and a real office address and phone number you can contact.",
  },
  {
    title: "Trust your own judgement",
    text: "You should never feel rushed, and you should always be able to leave a situation that feels unsafe.",
  },
];

const FAQS = [
  {
    q: "Which model agencies in Ghana are taking new faces?",
    a: "Brew Model Management scouts new faces across Accra, Kumasi and Takoradi all year. Send a clear headshot, a full-length photo, your age and your measurements.",
  },
  {
    q: "How do I join a modeling agency in Ghana?",
    a: "Apply online through our Become a Model form. Models applying or working in Ghana pay a fee of GHS 600; models applying from outside Ghana pay no fees.",
  },
  {
    q: "What are the fees for models joining in Ghana?",
    a: "For models applying or working in Ghana, the fee is GHS 600. It covers admin and paperwork, including portfolio processing and comp card production. Models applying from outside Ghana, including South Africa and international applicants, pay no fees.",
  },
  {
    q: "Do I need experience to join a modelling agency in Ghana?",
    a: "No. New faces are welcome. Send clean, natural digitals taken in daylight, your measurements and your contact details, and our scouting team reviews every submission.",
  },
  {
    q: "How do I book a model in Accra?",
    a: "Send your shoot dates, location, usage and budget through our Book a Model form. We reply with a shortlist, digitals, measurements and rates.",
  },
  {
    q: "Do Ghanaian model agencies represent men?",
    a: "Yes. Our Accra board represents women, men and new faces across fashion, commercial, runway and campaign work.",
  },
];

export const Route = createFileRoute("/modeling-agency-ghana")({
  loader: async () => {
    const [models, castings] = await Promise.all([
      listPublicModels(),
      listPublicCastings({ data: { country: "Ghana" } }),
    ]);
    return { models, castings };
  },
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
              name: "Brew Model Management, Accra",
              description: DESCRIPTION,
              url: URL,
              telephone: "+233 53 557 7736",
              email: "info@brewmodels.com",
              image: SHARE_IMAGES.editorial,
              address: {
                "@type": "PostalAddress",
                streetAddress: "Untamed Empire, Spintex Road",
                addressLocality: "Accra",
                addressCountry: "GH",
              },
              areaServed: [
                { "@type": "Country", name: "Ghana" },
                { "@type": "City", name: "Accra" },
                { "@type": "City", name: "Tema" },
                { "@type": "City", name: "Kumasi" },
                { "@type": "City", name: "Takoradi" },
                { "@type": "City", name: "Cape Coast" },
                { "@type": "City", name: "Tamale" },
              ],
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
                { "@type": "ListItem", position: 2, name: "Modelling Agencies in Ghana", item: URL },
              ],
            },
          ],
        }),
      },
    ],
  }),
  component: GhanaPage,
});

function GhanaPage() {
  const { models, castings } = Route.useLoaderData();
  const accra = (models as PublicModel[]).filter((m) => m.location === "Accra").slice(0, 8);
  const today = new Date().toISOString().slice(0, 10);
  const upcomingCastings = castings.filter((c) => (c.end_date ?? c.casting_date) >= today);

  return (
    <main className="mx-auto max-w-[1600px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
      <p className="brew-eyebrow text-muted-foreground">Accra, Ghana</p>
      <h1 className="brew-display mt-4 text-4xl md:text-7xl">Modelling Agencies in Ghana</h1>
      <p className="mt-8 max-w-3xl text-xl leading-relaxed md:text-2xl md:leading-[1.4]">
        Brew Model Management is a modeling agency in Accra. We scout, develop and place models
        with the brands, photographers and productions shooting in Ghana and beyond. Our board
        covers women, men and new faces across fashion, commercial, runway and campaign work, and
        we welcome applicants of every look, age (18 and over) and background.
      </p>

      <div className="mt-16 grid gap-10 border-t border-border pt-12 md:grid-cols-3">
        <div>
          <h2 className="brew-display text-2xl">Booking models in Accra</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Tell us the shoot dates, location, usage and budget, and we propose a shortlist with
            digitals, measurements and rates. We work with local and visiting productions across
            Osu, East Legon, Airport Residential and the wider capital, and can support castings,
            fittings and travel across Ghana.
          </p>
        </div>
        <div>
          <h2 className="brew-display text-2xl">Model scouting in Ghana</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            We are always looking for new faces in Accra, Kumasi, Takoradi and across the country.
            Send clean digitals, your measurements and your contact details, and
            our scouting team reviews every submission. Models applying or working in Ghana pay a
            fee of GHS 600. Models applying from outside Ghana pay no fees.
          </p>
        </div>
        <div>
          <h2 className="brew-display text-2xl">From Ghana to the world</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Alongside our{" "}
            <Link to="/modelling-agency-cape-town" className="underline">
              Cape Town
            </Link>{" "}
            and{" "}
            <Link to="/modelling-agency-johannesburg" className="underline">
              Johannesburg
            </Link>{" "}
            boards, we place Ghanaian talent with international agencies and clients, developing
            portfolios that travel between African and global markets. New to the industry? Read our{" "}
            <Link to="/how-to-become-a-model" className="underline">
              guide to becoming a model
            </Link>
            .
          </p>
        </div>
      </div>

      <section className="mt-20 border-t border-border pt-12">
        <h2 className="brew-display text-3xl md:text-4xl">
          How to choose a legit modelling agency in Ghana
        </h2>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Scams are common in this industry, so check any agency, including us, against this list
          before you send photos or pay anything.
        </p>
        <ol className="mt-8 grid gap-6 md:grid-cols-2">
          {CHECKLIST.map((item, i) => (
            <li key={item.title} className="border border-border p-6">
              <p className="brew-eyebrow opacity-60">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-2 text-lg font-medium">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          How Brew handles this: every model receives a written agreement before work begins, and
          the fee for Ghana models is stated on this page. We never ask for payment for bookings or
          introductions.
        </p>
      </section>

      <section className="mt-20 border-t border-border pt-12">
        <h2 className="brew-display text-2xl">Upcoming model castings in Accra</h2>
        {upcomingCastings.length > 0 ? (
          <ul className="mt-8 divide-y divide-border border border-border">
            {upcomingCastings.map((c) => (
              <li key={c.id} className="grid gap-2 p-5 md:grid-cols-[160px_minmax(0,1fr)] md:gap-6">
                <p className="brew-eyebrow opacity-60">
                  {c.casting_date}
                  {c.end_date && c.end_date !== c.casting_date ? ` → ${c.end_date}` : ""}
                </p>
                <div>
                  <p className="font-medium">{c.title}{c.client ? `, ${c.client}` : ""}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {[c.location, c.country].filter(Boolean).join(", ")}
                  </p>
                  {c.criteria ? <p className="mt-2 text-sm text-muted-foreground">Casting criteria: {c.criteria}</p> : null}
                  {c.description ? <p className="mt-2 text-sm text-muted-foreground">{c.description}</p> : null}
                </div>
              </li>
            ))}
          </ul>
        ) : null}
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Accra Fashion Week returns 15 to 20 December 2026 with the Face of Accra Fashion Week search. Read our{" "}
          <Link to="/blog/$slug" params={{ slug: "accra-fashion-week-2026-casting-guide" }} className="underline">
            Accra Fashion Week casting guide
          </Link>{" "}
          or the full{" "}
          <Link to="/casting-calendar" className="underline">model casting calendar</Link>.
        </p>
      </section>

      <section className="mt-20 border-t border-border pt-12">
        <h2 className="brew-display text-3xl md:text-4xl">Where we work in Ghana</h2>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Brew Model Management books models and scouts new faces across Ghana. Our Accra office
          coordinates productions, castings and modelling jobs in every region below.
        </p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {AREAS.map((a) => (
            <div key={a.name} className="border border-border p-6">
              <h3 className="brew-display text-xl">{a.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{a.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {accra.length > 0 && (
        <section className="mt-20 border-t border-border pt-12">
          <h2 className="brew-display text-3xl md:text-4xl">Models based in Accra</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
            {accra.map((m) => (
              <ModelCard key={m.id} model={m} />
            ))}
          </div>
        </section>
      )}

      <section className="mt-20 border-t border-border pt-12">
        <h2 className="brew-display text-3xl md:text-4xl">
          Questions about modelling agencies in Ghana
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

      <section className="mt-20 border-t border-border pt-12">
        <h2 className="brew-display text-3xl md:text-4xl">Contact our Accra office</h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Booking a model, planning a campaign or asking about representation in Ghana? Send us a
          message and the Accra team will reply. Submitting an enquiry is free.
        </p>
        <GhanaContactForm />
      </section>

      <section className="mt-20 grid gap-8 border-t border-border pt-12 md:grid-cols-3">
        <div>
          <h2 className="brew-display text-2xl">Accra office</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">Untamed Empire, Spintex Road, Accra, Ghana</p>
        </div>
        <div>
          <p className="brew-eyebrow text-muted-foreground">Contact</p>
          <p className="mt-4 text-sm">
            <a href="tel:+233535577736" className="hover:underline">
              +233 53 557 7736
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
          Book a model in Ghana
        </Link>
        <Link
          to="/become-a-model"
          className="inline-flex h-12 items-center justify-center border border-foreground px-8 brew-eyebrow"
        >
          Apply to be scouted
        </Link>
        <Link
          to="/modeling-agency-south-africa"
          className="inline-flex h-12 items-center justify-center px-8 brew-eyebrow underline"
        >
          Our South Africa board
        </Link>
      </div>
    </main>
  );
}

const field =
  "h-12 w-full border border-border bg-background px-4 text-sm outline-none focus:border-foreground";

function GhanaContactForm() {
  const submitContact = useServerFn(submitContactMessage);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setBusy(true);
    const payload = {
      name: data["name"] ?? "",
      email: data["email"] ?? "",
      category: "General enquiry",
      message: `[Ghana page] ${data["message"] ?? ""}`,
    };
    const parsed = contactSubmissionSchema.safeParse(payload);
    if (!parsed.success) { setBusy(false); toast.error(parsed.error.issues[0]?.message ?? "Please check your message."); return; }
    try { const result = await submitContact({ data: parsed.data }); if (!result.ok) { setBusy(false); toast.error(result.message); return; } toast.success(result.message); }
    catch { setBusy(false); toast.error("Message could not be sent. Please try again."); return; }
    setBusy(false);
    form.reset();

  };

  return (
    <form onSubmit={onSubmit} className="mt-8 flex max-w-xl flex-col gap-4">
      <input name="name" required placeholder="Full name" aria-label="Full name" className={field} />
      <input
        name="email"
        type="email"
        required
        placeholder="Email"
        aria-label="Email"
        className={field}
      />
      <textarea
        name="message"
        required
        rows={5}
        placeholder="Tell us about your booking, campaign or question"
        aria-label="Message"
        className="w-full border border-border bg-background p-4 text-sm outline-none focus:border-foreground"
      />
      <Button variant="editorialSolid"
        type="submit"
        disabled={busy}
        className="inline-flex h-12 items-center justify-center bg-foreground px-8 brew-eyebrow text-background disabled:opacity-50"
      >
        {busy ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
