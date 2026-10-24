import { shareImageMeta, SHARE_IMAGES } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      ...shareImageMeta(SHARE_IMAGES.editorial),
      { property: "og:url", content: "https://www.brewmodels.com/about" },
      { title: "About Brew Model Management | Fashion & Editorial Agency in Accra, Cape Town & Johannesburg" },
      {
        name: "description",
        content:
          "Meet the agency scouting, developing and booking fashion, editorial and commercial models across Accra, Cape Town and Johannesburg. Free to apply, trusted by brands.",
      },
      { property: "og:title", content: "About Brew Model Management | Fashion & Editorial Agency in Accra, Cape Town & Johannesburg" },
      {
        property: "og:description",
        content: "Scouting, development and bookings for fashion, editorial and commercial models in Accra, Cape Town and Johannesburg.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://www.brewmodels.com/about" }],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <main className="mx-auto max-w-[1600px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
      <h1 className="brew-display text-4xl md:text-7xl">About Brew</h1>
      <p className="mt-8 max-w-3xl text-xl leading-relaxed md:text-3xl md:leading-[1.35]">
        Brew Model Management represents distinctive talent across Ghana, South Africa and
        international markets, placing faces with the campaigns, editorials and runways that define
        the moment.
      </p>

      <p className="mt-6 max-w-3xl text-sm leading-relaxed text-muted-foreground">
        Brew Model Management, formerly Prime Model Management, has represented models in Ghana for six years and is now expanding into South Africa.
      </p>

      <div className="mt-16 grid gap-10 border-t border-border pt-12 md:grid-cols-3">
        {[
          {
            title: "Scouting",
            body: "We find faces on the street, on campus and online across the continent, and we take the time to develop them properly.",
          },
          {
            title: "Development",
            body: "Portfolio building, movement, casting preparation and career guidance, every model is prepared before they are placed.",
          },
          {
            title: "Placement",
            body: "Campaigns, editorial, commercial, runway and film, with clients in Accra, Cape Town, Johannesburg and abroad.",
          },
        ].map((item) => (
          <div key={item.title}>
            <h2 className="brew-eyebrow text-muted-foreground">{item.title}</h2>

            <p className="mt-4 text-sm leading-relaxed">{item.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-20 flex flex-wrap gap-4">
        <Link
          to="/become-a-model"
          className="inline-flex h-12 items-center justify-center bg-foreground px-8 brew-eyebrow text-background"
        >
          Become a Model
        </Link>
        <Link
          to="/models"
          className="inline-flex h-12 items-center justify-center border border-foreground px-8 brew-eyebrow"
        >
          View the board
        </Link>
        <Link
          to="/contact"
          className="inline-flex h-12 items-center justify-center border border-foreground px-8 brew-eyebrow"
        >
          Contact us
        </Link>
      </div>
    </main>
  );
}
