const BASE = "https://www.brewmodels.com";

// Equivalent "how to become a model" pages for each market.
const ALTERNATES = [
  { hreflang: "en-GB", path: "/become-a-model-uk" },
  { hreflang: "en-US", path: "/become-a-model-usa" },
  { hreflang: "fr-FR", path: "/devenir-mannequin" },
  { hreflang: "es-ES", path: "/como-ser-modelo" },
  { hreflang: "it-IT", path: "/diventare-modello" },
  { hreflang: "x-default", path: "/become-a-model-usa" },
];

export const HREFLANG_LINKS = ALTERNATES.map((a) => ({
  rel: "alternate",
  hrefLang: a.hreflang,
  href: `${BASE}${a.path}`,
}));
