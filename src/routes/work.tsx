import { retryOnNetworkError } from "@/lib/loader-retry";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { listPublicWork } from "@/lib/public.functions";
import { Reveal } from "@/components/site/Reveal";
import {
  WORK_CATEGORIES,
  embedUrl,
  videoThumbnailUrl,
  workDateLabel,
  type WorkProject,
} from "@/lib/work";

const SITE = "https://www.brewmodels.com";
const TITLE = "Our Work, Campaigns and Editorials | Brew Model Management";
const DESCRIPTION =
  "Campaigns, fashion shoots, editorials, films and brand collaborations featuring models represented by Brew Model Management in Ghana and South Africa.";

export const Route = createFileRoute("/work")({
  loader: () => retryOnNetworkError(() => listPublicWork()),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE}/work` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: `${SITE}/work` }],
  }),
  component: WorkPage,
  errorComponent: () => (
    <main className="mx-auto max-w-[1600px] px-5 py-40 md:px-10">
      <h1 className="brew-display text-4xl">Our Work</h1>
      <p className="mt-4 text-sm text-muted-foreground">
        This page could not be loaded right now. Please try again.
      </p>
    </main>
  ),
});

function WorkPage() {
  const projects = (Route.useLoaderData() ?? []) as WorkProject[];
  const [filter, setFilter] = useState<string>("All");
  const used = WORK_CATEGORIES.filter((c) => projects.some((p) => p.category === c));
  const shown = filter === "All" ? projects : projects.filter((p) => p.category === filter);

  return (
    <main>
      <section className="border-b border-border">
        <div className="mx-auto max-w-[1600px] px-5 pb-12 pt-32 md:px-10 md:pb-16 md:pt-44">
          <p className="brew-eyebrow text-muted-foreground">Selected Projects</p>
          <h1 className="brew-display mt-5 text-5xl md:text-8xl">Our Work</h1>
          <p className="mt-6 max-w-xl text-sm text-muted-foreground md:text-base">
            Campaigns, fashion shoots, editorials, films and brand collaborations featuring Brew
            models across Accra, Cape Town, Johannesburg and beyond.
          </p>

          {used.length > 0 && (
            <div className="mt-10 flex flex-wrap gap-2">
              {["All", ...used].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setFilter(c)}
                  className={`min-h-[44px] border px-4 brew-eyebrow transition-colors ${
                    filter === c
                      ? "border-foreground bg-foreground text-background"
                      : "border-border hover:border-foreground"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-[1600px] px-5 py-16 md:px-10 md:py-24">
        {shown.length === 0 ? (
          <p className="text-sm text-muted-foreground">Work is being added shortly.</p>
        ) : (
          <div className="grid gap-x-6 gap-y-14 md:grid-cols-2">
            {shown.map((p, i) => (
              <Reveal key={p.id} delay={(i % 2) * 80}>
                <WorkCard project={p} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <section className="bg-ink text-paper">
        <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-32">
          <h2 className="brew-display text-4xl md:text-7xl">Start a project</h2>
          <p className="mt-6 max-w-lg text-sm opacity-70">
            Book Brew talent for your next campaign, editorial, commercial or production.
          </p>
          <Link
            to="/book"
            className="mt-10 inline-flex h-12 items-center justify-center bg-paper px-8 brew-eyebrow text-ink transition-opacity hover:opacity-85"
          >
            Book a Model
          </Link>
        </div>
      </section>
    </main>
  );
}

export function WorkCard({ project }: { project: WorkProject }) {
  const embed = embedUrl(project.video_url);
  const cover = project.cover_image ?? videoThumbnailUrl(project.video_url);
  const date = workDateLabel(project.project_date);

  return (
    <article>
      <div className="aspect-[4/3] w-full overflow-hidden bg-muted">
        {cover ? (
          <img
            src={cover}
            alt={`${project.title}${project.client ? `, ${project.client}` : ""}, ${project.category} by Brew Model Management`}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center brew-eyebrow text-muted-foreground">
            {project.category}
          </div>
        )}
      </div>

      <p className="brew-eyebrow mt-4 text-muted-foreground">
        {[project.category, date].filter(Boolean).join(" · ")}
      </p>
      <h2 className="brew-display mt-2 text-2xl md:text-3xl">{project.title}</h2>
      {project.client ? <p className="mt-1 text-sm">{project.client}</p> : null}
      {project.description ? (
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
          {project.description}
        </p>
      ) : null}
      {embed ? (
        <div className="mt-5 aspect-video w-full overflow-hidden bg-muted">
          <iframe
            src={embed}
            title={`${project.title} video`}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        </div>
      ) : null}
      {project.images && project.images.length > 0 ? (
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {project.images.map((img) => (
            <div key={img.id} className="aspect-[3/4] overflow-hidden bg-muted">
              <img
                src={img.url}
                alt={img.alt ?? `${project.title} by Brew Model Management`}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-top"
              />
            </div>
          ))}
        </div>
      ) : null}

      {project.video_url && !embed ? (
        <a
          href={project.video_url}
          target="_blank"
          rel="noreferrer noopener"
          className="mt-3 inline-block brew-eyebrow border-b border-foreground/40 pb-1 hover:border-foreground"
        >
          Watch the film →
        </a>
      ) : null}
    </article>
  );
}
