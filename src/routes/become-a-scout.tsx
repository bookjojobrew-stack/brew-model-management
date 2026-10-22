import { shareImageMeta, SHARE_IMAGES } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { submitScoutApplication } from "@/lib/submissions.functions";
import { scoutSubmissionSchema } from "@/lib/submission-schemas";

const SCOUT_FAQS = [
  { q: "What does a model scout do?", a: "A model scout finds people with strong potential for fashion, commercial and runway work and introduces them to Brew Model Management for review." },
  { q: "Do I need experience to become a model scout?", a: "No. A good eye, a professional attitude and a wide network in your city matter more than experience. We guide new scouts on what our bookers look for." },
  { q: "Where can I scout for Brew Models?", a: "We welcome scouts in Accra and across Ghana, in Cape Town and Johannesburg, and in other cities across Africa." },
  { q: "Is it free to apply as a scout?", a: "Yes. Applying to join our scouting network costs nothing." },
];

export const Route = createFileRoute("/become-a-scout")({
  head: () => ({
    meta: [
      ...shareImageMeta(SHARE_IMAGES.editorial),
      { title: "Become a Model Scout in Ghana & South Africa | Brew Models" },
      {
        name: "description",
        content:
          "Join the Brew Model Management scouting network. Become a model scout or talent scout in Accra, Cape Town and Johannesburg and help discover new faces.",
      },
      { name: "keywords", content: "model scout Ghana, talent scout Accra, model scout South Africa, become a model scout, scouting jobs Cape Town, talent scout Johannesburg, modelling agency scout" },
      { property: "og:title", content: "Become a Model Scout | Brew Model Management" },
      {
        property: "og:description",
        content: "Scout new faces for a modelling agency in Accra, Cape Town and Johannesburg. Apply to join our scouting network.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.brewmodels.com/become-a-scout" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://www.brewmodels.com/become-a-scout" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "FAQPage",
              mainEntity: SCOUT_FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: "https://www.brewmodels.com/" },
                { "@type": "ListItem", position: 2, name: "Become a Scout", item: "https://www.brewmodels.com/become-a-scout" },
              ],
            },
          ],
        }),
      },
    ],
  }),
  component: ScoutPage,
});

const field =
  "h-12 w-full border border-border bg-background px-4 text-sm outline-none focus:border-foreground";

function ScoutPage() {
  const submitScout = useServerFn(submitScoutApplication);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    const parsed = scoutSubmissionSchema.safeParse(d);
    if (!parsed.success) { setBusy(false); toast.error(parsed.error.issues[0]?.message ?? "Please check your application."); return; }
    try { const result = await submitScout({ data: parsed.data }); setBusy(false); if (!result.ok) { toast.error(result.message); return; } toast.success(result.message); }
    catch { setBusy(false); toast.error("Application could not be sent. Please try again."); return; }
    setDone(true);
  };

  return (
    <main className="mx-auto max-w-[1600px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
      <p className="brew-eyebrow text-muted-foreground">Scouting network</p>
      <h1 className="brew-display mt-3 text-4xl md:text-7xl">Become a Model Scout</h1>
      <p className="mt-6 max-w-2xl text-sm text-muted-foreground">
        Have an eye for new faces? Join the Brew Model Management scouting network as a talent
        scout in Accra, Ghana, or in Cape Town and Johannesburg, South Africa. Help us discover the
        next generation of fashion, commercial and runway models across Africa.
      </p>

      {done ? (
        <p className="mt-12 max-w-xl border border-border p-6 text-sm">
          Thank you. Your scout application has been received and our team will review it shortly.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="mt-12 flex max-w-xl flex-col gap-4">
          <input name="full_name" required placeholder="Full name" aria-label="Full name" className={field} />
          <input name="email" type="email" required placeholder="Email" aria-label="Email" className={field} />
          <input name="phone" type="tel" placeholder="Phone / WhatsApp" aria-label="Phone" className={field} />
          <div className="grid gap-4 sm:grid-cols-2">
            <input name="city" placeholder="City" aria-label="City" className={field} />
            <select name="country" aria-label="Country" className={field} defaultValue="">
              <option value="" disabled>Country</option>
              <option>Ghana</option>
              <option>South Africa</option>
              <option>Other</option>
            </select>
          </div>
          <input name="instagram" type="text" maxLength={300} placeholder="Instagram handle or link" aria-label="Instagram link" className={field} />
          <textarea
            name="experience"
            rows={3}
            placeholder="Any scouting, fashion or talent experience?"
            aria-label="Experience"
            className="w-full border border-border bg-background p-4 text-sm outline-none focus:border-foreground"
          />
          <textarea
            name="about"
            required
            rows={5}
            placeholder="Tell us briefly about yourself and where you would scout"
            aria-label="About you"
            className="w-full border border-border bg-background p-4 text-sm outline-none focus:border-foreground"
          />
          <Button variant="editorialSolid"
            type="submit"
            disabled={busy}
            className="inline-flex h-12 items-center justify-center bg-foreground px-8 brew-eyebrow text-background disabled:opacity-50"
          >
            {busy ? "Sending…" : "Apply as a scout"}
          </Button>
        </form>
      )}
      <section className="mt-20 grid gap-12 md:grid-cols-2">
        <div>
          <h2 className="brew-display text-2xl md:text-4xl">Why scout with Brew</h2>
          <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
            <li>Work with an agency that represents models in{" "}
              <Link to="/modeling-agency-ghana" className="underline">Ghana</Link>,{" "}
              <Link to="/modelling-agency-cape-town" className="underline">Cape Town</Link> and{" "}
              <Link to="/modelling-agency-johannesburg" className="underline">Johannesburg</Link>.</li>
            <li>See the faces you discover on our <Link to="/models" className="underline">model board</Link> and in <Link to="/work" className="underline">campaigns</Link>.</li>
            <li>Share our <Link to="/how-to-become-a-model" className="underline">guide to becoming a model</Link> with new talent you meet.</li>
            <li>Know someone with potential? Send them to our <Link to="/become-a-model" className="underline">model application</Link>.</li>
          </ul>
        </div>
        <div>
          <h2 className="brew-display text-2xl md:text-4xl">Scout FAQs</h2>
          <dl className="mt-6 space-y-5 text-sm">
            {SCOUT_FAQS.map((f) => (
              <div key={f.q}>
                <dt className="font-medium">{f.q}</dt>
                <dd className="mt-1 text-muted-foreground">{f.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </main>
  );
}
