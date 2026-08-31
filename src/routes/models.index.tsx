import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { listPublicModels } from "@/lib/public.functions";
import { ModelCard } from "@/components/site/ModelCard";
import { CATEGORIES, LOCATIONS, type PublicModel } from "@/lib/brew";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/models/")({
  validateSearch: (search: Record<string, unknown>): { filter?: string } =>
    typeof search["filter"] === "string" ? { filter: search["filter"] } : {},
  loader: () => listPublicModels(),
  head: () => ({
    meta: [
      { title: "Models — Brew Model Management Board" },
      {
        name: "description",
        content:
          "Browse the Brew Model Management board: women, men, new faces, commercial and editorial talent in Accra and Cape Town.",
      },
      { property: "og:title", content: "Models — Brew Model Management Board" },
      {
        property: "og:description",
        content: "Browse the full board of talent represented by Brew Model Management.",
      },
    ],
  }),
  component: ModelsPage,
});

const PAGE_SIZE = 24;

function ModelsPage() {
  const models = (Route.useLoaderData() ?? []) as PublicModel[];
  const { filter } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState<string | undefined>(undefined);
  const [visible, setVisible] = useState(PAGE_SIZE);

  const active = filter;

  const results = useMemo(() => {
    return models.filter((m) => {
      const byCategory = !active
        ? true
        : active === "New Faces"
          ? m.new_face
          : m.categories.includes(active);
      const byLocation = !location || m.location === location;
      const byQuery = !query || m.name.toLowerCase().includes(query.toLowerCase());
      return byCategory && byLocation && byQuery;
    });
  }, [models, active, location, query]);

  // Reset paging whenever the result set changes.
  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [active, location, query]);

  const shown = results.slice(0, visible);
  const remaining = results.length - shown.length;

  const setFilter = (value?: string) =>
    navigate({ to: ".", search: value ? { filter: value } : {}, replace: true });

  return (
    <main className="mx-auto max-w-[1600px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
      <h1 className="brew-display text-4xl md:text-7xl">Models</h1>
      <p className="mt-4 max-w-md text-sm text-muted-foreground">
        {results.length} {results.length === 1 ? "model" : "models"} represented across Accra and
        Cape Town.
      </p>

      <div className="mt-10 flex flex-col gap-6">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name"
          aria-label="Search models by name"
          className="h-12 w-full max-w-sm border border-border bg-background px-4 text-sm outline-none focus:border-foreground"
        />

        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
          <FilterChip active={!active} onClick={() => setFilter(undefined)}>
            All
          </FilterChip>
          {CATEGORIES.map((c) => (
            <FilterChip key={c} active={active === c} onClick={() => setFilter(c)}>
              {c}
            </FilterChip>
          ))}
        </div>

        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
          <FilterChip active={!location} onClick={() => setLocation(undefined)}>
            All locations
          </FilterChip>
          {LOCATIONS.map((l) => (
            <FilterChip key={l} active={location === l} onClick={() => setLocation(l)}>
              {l}
            </FilterChip>
          ))}
        </div>
      </div>

      {results.length === 0 ? (
        <p className="mt-16 text-sm text-muted-foreground">No models match these filters.</p>
      ) : (
        <>
          <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-12 sm:grid-cols-3 md:gap-x-6 lg:grid-cols-4 xl:grid-cols-5">
            {shown.map((m, i) => (
              <ModelCard key={m.id} model={m} priority={i < 4} />
            ))}
          </div>

          {remaining > 0 && (
            <div className="mt-16 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
                className="h-12 border border-foreground px-10 brew-eyebrow transition-colors hover:bg-foreground hover:text-background"
              >
                Load more
              </button>
              <p className="text-xs text-muted-foreground">
                Showing {shown.length} of {results.length}
              </p>
            </div>
          )}
        </>
      )}
    </main>
  );
}


function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "h-9 border px-4 brew-eyebrow transition-colors",
        active
          ? "border-foreground bg-foreground text-background"
          : "border-border text-muted-foreground hover:border-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

function PlaceholderCard() {
  return (
    <div className="group block" aria-hidden="true">
      <div className="relative overflow-hidden bg-muted">
        <div className="flex aspect-[3/4] w-full items-center justify-center brew-eyebrow text-muted-foreground/40">
          Available slot
        </div>
      </div>
      <div className="mt-3 h-5 w-24 bg-muted/60" />
      <div className="mt-2 h-3 w-16 bg-muted/40" />
    </div>
  );
}
