import { Link } from "@tanstack/react-router";
import type { PublicModel } from "@/lib/brew";

export function ModelCard({ model, priority = false }: { model: PublicModel; priority?: boolean }) {
  const primary = model.categories?.[0] ?? "Models";
  return (
    <Link
      to="/models/$slug"
      params={{ slug: model.slug }}
      className="group block"
      aria-label={`View ${model.name}'s profile`}
    >
      <div className="relative overflow-hidden bg-muted">
        <div className="aspect-[3/4] w-full">
          {model.cover_image ? (
            <img
              src={model.cover_image}
              alt={`${model.name} — ${primary} model represented by Brew Model Management in ${model.location}`}
              loading={priority ? "eager" : "lazy"}
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center brew-eyebrow text-muted-foreground">
              No image
            </div>
          )}
        </div>
        {model.new_face && (
          <span className="absolute left-3 top-3 bg-ink px-2 py-1 brew-eyebrow text-paper">
            New Face
          </span>
        )}
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-3">
        <h3 className="brew-display text-lg tracking-tight">{model.name}</h3>
        <span className="brew-eyebrow text-muted-foreground">{model.location}</span>
      </div>
      <p className="brew-eyebrow mt-1 text-muted-foreground">{model.categories.join(" · ")}</p>
    </Link>
  );
}
