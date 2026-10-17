import { createFileRoute, Link } from "@tanstack/react-router";

const URL = "https://www.brewmodels.com/submit";

export const Route = createFileRoute("/submit")({
  head: () => ({
    meta: [
      { title: "Submit to Brew Model Management | New Faces" },
      {
        name: "description",
        content:
          "Submit to Brew Model Management online. Models, aspiring models and scouts in Accra, Cape Town and Johannesburg can apply here.",
      },
      { property: "og:title", content: "Submit to Brew Model Management" },
      {
        property: "og:description",
        content: "Every model was once an amateur. Submit to us online.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: URL },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: URL }],
  }),
  component: SubmitPage,
});

const pill =
  "inline-flex items-center justify-center rounded-xl bg-foreground px-5 py-3 text-[11px] font-semibold uppercase tracking-wide text-background transition-opacity hover:opacity-80";

function SubmitPage() {
  return (
    <main className="mx-auto max-w-[1200px] px-5 pb-24 pt-28 md:px-10 md:pt-40">
      <h1 className="font-serif text-5xl uppercase leading-[0.95] tracking-tight md:text-8xl">
        Every model was once an amateur. Creativity takes courage!
      </h1>
      <div className="mt-8 space-y-2 text-base md:text-lg">
        <p>submit to us online</p>
        <p>we respond to selected new faces in 72 hours</p>
        <p>For models and aspiring models, use the "Submit to us" click</p>
      </div>
      <div className="mt-16 flex flex-wrap justify-center gap-4">
        <Link to="/become-a-model" className={pill}>Submit to us</Link>
        <Link to="/become-a-scout" className={pill}>Submit a model (for scouts only)</Link>
        <Link to="/blog" className={pill}>Read our career tips</Link>
        <Link to="/contact" className={pill}>Join our team</Link>
      </div>
    </main>
  );
}
