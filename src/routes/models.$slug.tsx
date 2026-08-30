import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getPublicModel } from "@/lib/public.functions";
import { publicAvailability } from "@/lib/brew";

export const Route = createFileRoute("/models/$slug")({
  loader: async ({ params }) => {
    const result = await getPublicModel({ data: { slug: params.slug } });
    if (!result) throw notFound();
    return result;
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Model not found — Brew" }, { name: "robots", content: "noindex" }],
      };
    }
    const m = loaderData.model;
    const title = `${m.name} — ${m.categories[0] ?? "Model"} | Brew Model Management`;
    const description = `${m.name}, ${m.categories.join(", ")} model based in ${m.location}, represented by Brew Model Management. View measurements, portfolio and booking details.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  component: ModelProfile,
});

function Stat({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div className="border-t border-border py-3">
      <p className="brew-eyebrow text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm">{value}</p>
    </div>
  );
}

function GallerySlot({
  src,
  alt,
  eager = false,
}: {
  src: string | null | undefined;
  alt: string;
  eager?: boolean;
}) {
  if (!src) {
    return (
      <div
        className="flex aspect-[3/4] w-full items-center justify-center bg-muted brew-eyebrow text-muted-foreground/40"
        aria-hidden="true"
      >
        Image slot
      </div>
    );
  }
  return (
    <div className="aspect-[3/4] w-full overflow-hidden bg-muted">
      <img
        src={src}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className="h-full w-full object-cover"
      />
    </div>
  );
}

function ModelProfile() {
  const { model, images } = Route.useLoaderData();

  // Exactly six gallery slots: the model's cover + portfolio photos fill first,
  // remaining slots render as placeholders (replaceable from the visual editor).
  const photos = [
    model.cover_image,
    ...images.map((img) => img.url),
  ].filter((u): u is string => Boolean(u));

  return (
    <main className="mx-auto max-w-[1600px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
      <Link to="/models" className="brew-eyebrow text-muted-foreground hover:text-foreground">
        ← All models
      </Link>

      <div className="mt-8 grid gap-10 md:grid-cols-[1fr_320px] md:gap-16">
        <div>
          <h1 className="brew-display text-4xl md:text-7xl">{model.name}</h1>
          <p className="brew-eyebrow mt-3 text-muted-foreground">
            {model.categories.join(" · ")} — {model.location}
          </p>
          {model.bio && <p className="mt-8 max-w-2xl text-base leading-relaxed">{model.bio}</p>}

          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            <GallerySlot
              src={photos[0]}
              alt={`${model.name} portfolio photo 1 — Brew Model Management`}
              eager
            />
            <GallerySlot
              src={photos[1]}
              alt={`${model.name} portfolio photo 2 — Brew Model Management`}
              eager
            />
            <GallerySlot
              src={photos[2]}
              alt={`${model.name} portfolio photo 3 — Brew Model Management`}
            />
            <GallerySlot
              src={photos[3]}
              alt={`${model.name} portfolio photo 4 — Brew Model Management`}
            />
            <GallerySlot
              src={photos[4]}
              alt={`${model.name} portfolio photo 5 — Brew Model Management`}
            />
            <GallerySlot
              src={photos[5]}
              alt={`${model.name} portfolio photo 6 — Brew Model Management`}
            />
          </div>
        </div>

        <aside className="md:sticky md:top-28 md:self-start">
          <p className="brew-eyebrow text-muted-foreground">Measurements</p>
          <div className="mt-4">
            <Stat label="Height" value={model.height} />
            <Stat label="Bust" value={model.bust} />
            <Stat label="Waist" value={model.waist} />
            <Stat label="Hips" value={model.hips} />
            <Stat label="Dress" value={model.dress_size} />
            <Stat label="Shoe" value={model.shoe} />
            <Stat label="Hair" value={model.hair} />
            <Stat label="Eyes" value={model.eyes} />
          </div>

          {model.show_availability && (
            <p className="mt-6 brew-eyebrow">{publicAvailability(model.availability)}</p>
          )}

          <Link
            to="/book"
            search={{ model: model.slug }}
            className="mt-8 inline-flex h-12 w-full items-center justify-center bg-foreground px-8 brew-eyebrow text-background transition-opacity hover:opacity-85"
          >
            Book {model.name}
          </Link>

          <div className="mt-6 flex gap-4">
            {model.instagram && (
              <a
                href={model.instagram}
                target="_blank"
                rel="noreferrer noopener"
                className="brew-eyebrow hover:underline"
              >
                Instagram
              </a>
            )}
            {model.tiktok && (
              <a
                href={model.tiktok}
                target="_blank"
                rel="noreferrer noopener"
                className="brew-eyebrow hover:underline"
              >
                TikTok
              </a>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
