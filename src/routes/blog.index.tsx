import { shareImageMeta, SHARE_IMAGES } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { BLOG_CATEGORIES, BLOG_POSTS, formatPostDate, type BlogCategory } from "@/lib/blog";
import { cn } from "@/lib/utils";

const URL = "https://www.brewmodels.com/blog";
const TITLE = "Brew Journal | Modeling Tips, Castings Advice & Industry News";
const DESCRIPTION =
  "Modeling tips, castings advice and fashion industry news from Brew Model Management in Accra, Cape Town and Johannesburg.";

export const Route = createFileRoute("/blog/")({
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
          "@type": "Blog",
          name: "Brew Journal",
          url: URL,
          blogPost: BLOG_POSTS.map((p) => ({
            "@type": "BlogPosting",
            headline: p.title,
            datePublished: p.date,
            url: `${URL}/${p.slug}`,
          })),
        }),
      },
    ],
  }),
  component: BlogIndex,
});

function BlogIndex() {
  const [cat, setCat] = useState<BlogCategory | "All">("All");
  const posts = BLOG_POSTS.filter((p) => cat === "All" || p.category === cat);
  const [featured, ...rest] = posts;

  return (
    <main className="mx-auto max-w-[1200px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
      <p className="brew-eyebrow text-muted-foreground">Journal</p>
      <h1 className="brew-display mt-4 text-4xl md:text-7xl">The Brew Journal</h1>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
        Modeling tips, castings advice and industry news from our boards in Accra, Cape Town and
        Johannesburg.
      </p>
      <Link to="/casting-calendar" className="mt-6 inline-block brew-eyebrow underline underline-offset-8">
        View the casting calendar
      </Link>

      <div className="mt-10 flex flex-wrap gap-2">
        {(["All", ...BLOG_CATEGORIES] as const).map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={cn(
              "h-10 border px-4 brew-eyebrow transition-colors",
              cat === c ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground",
            )}
          >
            {c}
          </button>
        ))}
      </div>

      {featured && (
        <Link
          to="/blog/$slug"
          params={{ slug: featured.slug }}
          className="group mt-12 block border-t border-border pt-10"
        >
          <p className="brew-eyebrow text-muted-foreground">
            {featured.category} · {formatPostDate(featured.date)} · {featured.readMinutes} min read
          </p>
          <h2 className="brew-display mt-4 text-3xl group-hover:underline md:text-5xl">{featured.title}</h2>
          <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">{featured.excerpt}</p>
          <span className="mt-6 inline-block brew-eyebrow underline underline-offset-8">Read article</span>
        </Link>
      )}

      <div className="mt-14 grid gap-x-10 gap-y-12 border-t border-border pt-10 md:grid-cols-2">
        {rest.map((p) => (
          <Link key={p.slug} to="/blog/$slug" params={{ slug: p.slug }} className="group block">
            <p className="brew-eyebrow text-muted-foreground">
              {p.category} · {p.readMinutes} min read
            </p>
            <h3 className="brew-display mt-3 text-2xl group-hover:underline">{p.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.excerpt}</p>
          </Link>
        ))}
      </div>

      <section className="mt-20 bg-foreground px-6 py-12 text-background md:px-12">
        <h2 className="brew-display text-3xl md:text-4xl">Ready to start?</h2>
        <p className="mt-3 max-w-xl opacity-80">
          Applying to Brew is free. Brands and producers can send a brief and we will reply with
          available models.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/become-a-model" className="inline-flex h-12 items-center bg-background px-8 brew-eyebrow text-foreground">
            Apply to be a model
          </Link>
          <Link to="/contact" className="inline-flex h-12 items-center border border-background px-8 brew-eyebrow">
            Contact us
          </Link>
        </div>
      </section>
    </main>
  );
}
