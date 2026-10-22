import { shareImageMeta, SHARE_IMAGES, AGENCY_LOGO } from "@/lib/seo";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { formatPostDate, getPost, type Seg } from "@/lib/blog";

const BASE = "https://www.brewmodels.com/blog";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const post = getPost(params.slug);
    if (!post) throw notFound();
    return { post };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Article not found | Brew Journal" }, { name: "robots", content: "noindex" }] };
    const p = loaderData.post;
    const url = `${BASE}/${p.slug}`;
    return {
      meta: [
        ...shareImageMeta(SHARE_IMAGES.editorial),
        { title: p.seoTitle },
        { name: "description", content: p.metaDescription },
        { property: "og:title", content: p.seoTitle },
        { property: "og:description", content: p.metaDescription },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        { property: "article:published_time", content: p.date },
        { property: "article:section", content: p.category },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "BlogPosting",
                headline: p.title,
                image: SHARE_IMAGES.editorial,
                description: p.metaDescription,
                datePublished: p.date,
                dateModified: p.date,
                articleSection: p.category,
                mainEntityOfPage: url,
                author: { "@type": "Organization", name: "Brew Model Management" },
                publisher: { "@type": "Organization", name: "Brew Model Management", url: "https://www.brewmodels.com", logo: { "@type": "ImageObject", url: AGENCY_LOGO } },
              },
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "Home", item: "https://www.brewmodels.com/" },
                  { "@type": "ListItem", position: 2, name: "Journal", item: BASE },
                  { "@type": "ListItem", position: 3, name: p.title, item: url },
                ],
              },
            ],
          }),
        },
      ],
    };
  },
  notFoundComponent: PostNotFound,
  component: PostPage,
});

function PostNotFound() {
  return (
    <main className="mx-auto max-w-[800px] px-5 pb-24 pt-36">
      <h1 className="brew-display text-4xl">Article not found</h1>
      <Link to="/blog" className="mt-6 inline-block underline">Back to the Journal</Link>
    </main>
  );
}

function Segment({ s }: { s: Seg }) {
  if (typeof s === "string") return <>{s}</>;
  if ("post" in s)
    return (
      <Link to="/blog/$slug" params={{ slug: s.post }} className="underline underline-offset-4">
        {s.text}
      </Link>
    );
  return (
    <Link to={s.to} className="underline underline-offset-4">
      {s.text}
    </Link>
  );
}

function PostPage() {
  const { post } = Route.useLoaderData();
  const related = post.related.map(getPost).filter((p): p is NonNullable<typeof p> => !!p);

  return (
    <main className="mx-auto max-w-[820px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
      <nav className="brew-eyebrow text-muted-foreground">
        <Link to="/" className="hover:underline">Home</Link> /{" "}
        <Link to="/blog" className="hover:underline">Journal</Link> / {post.category}
      </nav>
      <h1 className="brew-display mt-6 text-4xl md:text-6xl">{post.title}</h1>
      <p className="mt-6 brew-eyebrow text-muted-foreground">
        {formatPostDate(post.date)} · {post.readMinutes} min read
      </p>
      <p className="mt-8 text-xl leading-relaxed">{post.excerpt}</p>

      <aside className="mt-10 border border-border p-6">
        <p className="brew-eyebrow">Key takeaways</p>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
          {post.takeaways.map((t) => <li key={t}>{t}</li>)}
        </ul>
      </aside>

      <article className="mt-12 space-y-12">
        {post.sections.map((sec) => (
          <section key={sec.h}>
            <h2 className="brew-display text-2xl md:text-3xl">{sec.h}</h2>
            {sec.p.map((para, i) => (
              <p key={i} className="mt-4 leading-relaxed text-muted-foreground">
                {para.map((s, j) => <Segment key={j} s={s} />)}
              </p>
            ))}
          </section>
        ))}
      </article>

      <section className="mt-16 bg-foreground px-6 py-10 text-background md:px-10">
        {post.cta === "apply" ? (
          <>
            <h2 className="brew-display text-3xl">Think you have what it takes?</h2>
            <p className="mt-3 opacity-80">Applying to Brew Model Management is free and takes a few minutes.</p>
          </>
        ) : (
          <>
            <h2 className="brew-display text-3xl">Casting in Ghana or South Africa?</h2>
            <p className="mt-3 opacity-80">Send us your brief and we will reply with available models.</p>
          </>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to={post.cta === "apply" ? "/become-a-model" : "/book"}
            className="inline-flex h-12 items-center bg-background px-8 brew-eyebrow text-foreground"
          >
            {post.cta === "apply" ? "Apply now" : "Book a model"}
          </Link>
          <Link to="/contact" className="inline-flex h-12 items-center border border-background px-8 brew-eyebrow">
            Contact us
          </Link>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-16 border-t border-border pt-10">
          <h2 className="brew-display text-2xl">Related articles</h2>
          <div className="mt-6 grid gap-8 md:grid-cols-2">
            {related.map((r) => (
              <Link key={r.slug} to="/blog/$slug" params={{ slug: r.slug }} className="group block">
                <p className="brew-eyebrow text-muted-foreground">{r.category}</p>
                <h3 className="mt-2 text-lg font-medium group-hover:underline">{r.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{r.excerpt}</p>
              </Link>
            ))}
          </div>
          <Link to="/blog" className="mt-8 inline-block brew-eyebrow underline underline-offset-8">
            All articles
          </Link>
        </section>
      )}
    </main>
  );
}
