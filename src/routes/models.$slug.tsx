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
        meta: [{ title: "Model not found, Brew" }, { name: "robots", content: "noindex" }],
      };
    }
    const m = loaderData.model;
    const title = `${m.name}, ${m.categories[0] ?? "Model"} | Brew Model Management`;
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

/** Turns a YouTube, Vimeo or Google Drive link into an embeddable player URL, else null. */
function embedUrl(url: string): string | null {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  const drive = url.match(/drive\.google\.com\/(?:file\/d\/([\w-]+)|open\?id=([\w-]+)|uc\?[^ ]*id=([\w-]+))/);
  if (drive) return `https://drive.google.com/file/d/${drive[1] ?? drive[2] ?? drive[3]}/preview`;
  return null;
}


/** Accepts either a full URL or a bare handle and returns a usable link. */
function socialHref(value: string, base: string): string {
  const v = value.trim();
  if (/^https?:\/\//i.test(v)) return v;
  return `${base}${v.replace(/^@/, "")}`;
}

function ModelProfile() {
  const { model, images } = Route.useLoaderData();

  const socials = [
    model.instagram && { label: "Instagram", href: socialHref(model.instagram, "https://instagram.com/") },
    model.tiktok && { label: "TikTok", href: socialHref(model.tiktok, "https://tiktok.com/@") },
    model.youtube && { label: "YouTube", href: socialHref(model.youtube, "https://youtube.com/@") },
    model.x_url && { label: "X", href: socialHref(model.x_url, "https://x.com/") },
    model.facebook && { label: "Facebook", href: socialHref(model.facebook, "https://facebook.com/") },
    model.website && { label: "Website", href: socialHref(model.website, "https://") },
  ].filter(Boolean) as { label: string; href: string }[];


  // Gallery is managed from the admin dashboard: cover first, then ordered portfolio
  // photos. Empty slots keep the editorial six-up grid balanced.
  const photoImages = images.filter((img) => img.kind !== "video");
  const videoImages = images.filter((img) => img.kind === "video");
  const photos = [model.cover_image, ...photoImages.map((img) => img.url)].filter((u): u is string =>
    Boolean(u),
  );
  const slots = photos.length > 6 ? photos : [...photos, ...Array(6 - photos.length).fill(null)];


  return (
    <main className="mx-auto max-w-[1600px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
      <Link to="/models" className="brew-eyebrow text-muted-foreground hover:text-foreground">
        ← All models
      </Link>

      <div className="mt-8 grid gap-10 md:grid-cols-[1fr_320px] md:gap-16">
        <div>
          <h1 className="brew-display text-4xl md:text-7xl">{model.name}</h1>
          <p className="brew-eyebrow mt-3 text-muted-foreground">
            {model.categories.join(" · ")}, {model.location}
          </p>
          {model.bio && (
            <section className="mt-8 max-w-2xl">
              <h2 className="brew-eyebrow text-muted-foreground">Biography</h2>
              <p className="mt-3 whitespace-pre-line text-base leading-relaxed">{model.bio}</p>
            </section>
          )}

          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {slots.map((src, i) => (
              <GallerySlot
                key={`${src ?? "slot"}-${i}`}
                src={src}
                alt={
                  photoImages[i - 1]?.alt ??
                  `${model.name} portfolio photo ${i + 1} | Brew Model Management`
                }
                eager={i < 2}
              />
            ))}
          </div>

          {(model.video_url || videoImages.length > 0) && (
            <section className="mt-16">
              <h2 className="brew-eyebrow text-muted-foreground">Video</h2>
              <div className="mt-4 grid gap-6">
                {[
                  ...(model.video_url ? [{ id: "primary", url: model.video_url }] : []),
                  ...videoImages.map((v) => ({ id: v.id, url: v.url })),
                ].map((v) => (
                  <div key={v.id} className="aspect-video w-full overflow-hidden bg-muted">
                    {embedUrl(v.url) ? (
                      <iframe
                        src={embedUrl(v.url)!}
                        title={`${model.name} video, Brew Model Management`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
                        allowFullScreen
                        loading="lazy"
                        className="h-full w-full border-0"
                      />
                    ) : (
                      <video
                        src={v.url}
                        controls
                        playsInline
                        preload="none"
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}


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

          {socials.length > 0 && (
            <div className="mt-8">
              <h2 className="brew-eyebrow text-muted-foreground">Follow</h2>
              <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="brew-eyebrow hover:underline"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

        </aside>
      </div>
    </main>
  );
}
