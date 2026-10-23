import { storagePath } from "./security-utils";
import { modelPhotoUrl } from "./model-photo";
import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const origin = process.env["SUPABASE_URL"];
  if (!key || !origin) throw new Error("Public agency settings are unavailable.");
  return createClient<Database>(origin, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

const MODEL_COLUMNS =
  "id, slug, name, categories, location, bio, cover_image, height, bust, waist, hips, shoe, hair, eyes, dress_size, age, instagram, tiktok, youtube, facebook, x_url, website, video_url, availability, show_availability, featured, new_face, sort_order";

const isRemote = (u: string) => /^https?:\/\//i.test(u);

const supabaseOrigin = () => process.env["SUPABASE_URL"] ?? "";

/**
 * Model videos live in the private bucket and are not resized, so they still get
 * short-lived signed links. Photos use stable URLs from modelPhotoUrl instead.
 */
async function signModelVideos(modelId: string, urls: string[]): Promise<Record<string, string>> {
  const entries = urls.flatMap((url) => {
    const path = storagePath(url, "model-images", supabaseOrigin());
    return path && path.split("/")[0] === modelId ? [{ url, path }] : [];
  });
  if (entries.length === 0) return {};
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.storage
    .from("model-images")
    .createSignedUrls(entries.map((entry) => entry.path), 60 * 60);
  if (error) console.error("video signing failed", error);
  const map: Record<string, string> = {};
  (data ?? []).forEach((row, i) => {
    const entry = entries[i];
    if (entry && row.signedUrl) map[entry.url] = row.signedUrl;
  });
  return map;
}

export const listPublicModels = createServerFn({ method: "GET" }).handler(async () => {
  const client = publicClient();
  const { data, error } = await client
    .from("models")
    .select(MODEL_COLUMNS)
    .eq("published", true).eq("archived", false)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw new Error(error.message);
  const base = data ?? [];
  // Models without a chosen cover fall back to their first gallery photo.
  const missing = base.filter((m) => !m.cover_image).map((m) => m.id);
  const firstImg: Record<string, string> = {};
  if (missing.length) {
    const { data: imgs } = await client
      .from("model_images")
      .select("model_id, url, kind, sort_order")
      .in("model_id", missing)
      .neq("kind", "video")
      .order("sort_order", { ascending: true });
    for (const i of imgs ?? []) if (!firstImg[i.model_id]) firstImg[i.model_id] = i.url;
  }
  return base.map((m) => ({
    ...m,
    cover_image: modelPhotoUrl(m.id, m.cover_image ?? firstImg[m.id], 560, supabaseOrigin()),
  }));
});

export const getPublicModel = createServerFn({ method: "GET" })
  .inputValidator((data: { slug: string }) => ({ slug: String(data.slug).slice(0, 120) }))
  .handler(async ({ data }) => {
    const supabase = publicClient();
    const { data: model, error } = await supabase
      .from("models")
      .select(MODEL_COLUMNS)
    .eq("published", true).eq("archived", false)
      .eq("slug", data.slug)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!model) return null;
    const { data: images } = await supabase
      .from("model_images")
      .select("id, url, alt, kind, sort_order")
      .eq("model_id", model.id)
      .order("sort_order", { ascending: true });
    const rows = images ?? [];
    const videos = await signModelVideos(model.id, rows.filter((i) => i.kind === "video").map((i) => i.url));
    return {
      model: { ...model, cover_image: modelPhotoUrl(model.id, model.cover_image, 1200, supabaseOrigin()) },
      images: rows
        .map((i) => ({
          ...i,
          url:
            i.kind === "video"
              ? (videos[i.url] ?? (isRemote(i.url) && !storagePath(i.url, "model-images", supabaseOrigin()) ? i.url : ""))
              : (modelPhotoUrl(model.id, i.url, 1200, supabaseOrigin()) ?? ""),
        }))
        .filter((i) => Boolean(i.url)),
    };
  });


export const getSiteSettings = createServerFn({ method: "GET" }).handler(async () => {
  const { data } = await publicClient().from("site_settings").select("key, value");
  const map: Record<string, Record<string, string>> = {};
  for (const row of data ?? []) map[row.key] = (row.value ?? {}) as Record<string, string>;
  return map;
});

export const listPublicCastings = createServerFn({ method: "GET" })
  .inputValidator((data?: { country?: string }) => ({ country: data?.country ?? null }))
  .handler(async ({ data }) => {
    const client = publicClient();
    let q = client
      .from("castings")
      .select("id, title, client, location, country, casting_date, end_date, criteria, description")
      .eq("published", true)
      .order("casting_date", { ascending: true });
    if (data.country) q = q.eq("country", data.country);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

const WORK_COLUMNS =
  "id, slug, title, client, category, description, cover_image, video_url, project_date, featured, published, sort_order";

/** Published Our Work projects, cover photos resolved to short lived signed links. */
export const listPublicWork = createServerFn({ method: "GET" }).handler(async () => {
  const client = publicClient();
  const { data, error } = await client
    .from("work_projects")
    .select(WORK_COLUMNS)
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .order("project_date", { ascending: false, nullsFirst: false });
  if (error) throw new Error(error.message);
  const rows = data ?? [];
  const paths = Array.from(
    new Set(rows.map((r) => r.cover_image).filter((u): u is string => typeof u === "string" && !isRemote(u))),
  );
  const signed: Record<string, string> = {};
  if (paths.length > 0) {
    const { data: urls } = await client.storage.from("work-images").createSignedUrls(paths, 60 * 60);
    (urls ?? []).forEach((row, i) => {
      const path = paths[i];
      if (path && row.signedUrl) signed[path] = row.signedUrl;
    });
  }
  // Gallery photos for every project, resolved to signed links in one round trip.
  const ids = rows.map((r) => r.id);
  const { data: galleryRows } = ids.length
    ? await client
        .from("work_project_images")
        .select("id, project_id, url, alt, sort_order")
        .in("project_id", ids)
        .order("sort_order", { ascending: true })
    : { data: [] as never[] };
  const galleryPaths = Array.from(
    new Set(
      (galleryRows ?? [])
        .map((g) => g.url)
        .filter((u): u is string => typeof u === "string" && !isRemote(u)),
    ),
  );
  if (galleryPaths.length > 0) {
    const { data: urls } = await client.storage
      .from("work-images")
      .createSignedUrls(galleryPaths, 60 * 60);
    (urls ?? []).forEach((row, i) => {
      const path = galleryPaths[i];
      if (path && row.signedUrl) signed[path] = row.signedUrl;
    });
  }

  return rows.map((r) => ({
    ...r,
    cover_image: r.cover_image
      ? isRemote(r.cover_image)
        ? r.cover_image
        : (signed[r.cover_image] ?? null)
      : null,
    images: (galleryRows ?? [])
      .filter((g) => g.project_id === r.id)
      .map((g) => ({
        id: g.id,
        alt: g.alt,
        url: isRemote(g.url) ? g.url : (signed[g.url] ?? ""),
      }))
      .filter((g) => Boolean(g.url)),
  }));
});

const HOME_MODEL_COLUMNS = "id, slug, name, categories, location, cover_image, height, featured, new_face";

/**
 * Only what the home page shows: 12 board models, 3 new faces and 4 Our Work covers.
 * Photo URLs are built without any storage calls, and project galleries are skipped.
 */
export const getHomeContent = createServerFn({ method: "GET" }).handler(async () => {
  const client = publicClient();
  const [modelsResult, workResult] = await Promise.all([
    client
      .from("models")
      .select(HOME_MODEL_COLUMNS)
      .eq("published", true).eq("archived", false)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }),
    client
      .from("work_projects")
      .select(WORK_COLUMNS)
      .eq("published", true)
      // Highlighted projects first, then the rest of the board.
      .order("featured", { ascending: false })
      .order("sort_order", { ascending: true })
      .order("project_date", { ascending: false, nullsFirst: false })
      .limit(4),
  ]);
  if (modelsResult.error) throw new Error(modelsResult.error.message);
  if (workResult.error) throw new Error(workResult.error.message);

  const models = modelsResult.data ?? [];
  // Admin picks which profiles appear in the homepage grid (the "Homepage" toggle).
  // With none chosen, the first models on the board are shown instead.
  const chosen = models.filter((m) => m.featured);
  const board = (chosen.length > 0 ? chosen : models).slice(0, 12);
  const newFaces = models.filter((m) => m.new_face).slice(0, 3);

  // Models without a chosen cover fall back to their first gallery photo.
  const shown = [...new Map([...board, ...newFaces].map((m) => [m.id, m])).values()];
  const missing = shown.filter((m) => !m.cover_image).map((m) => m.id);
  const firstImg: Record<string, string> = {};
  if (missing.length) {
    const { data: imgs } = await client
      .from("model_images")
      .select("model_id, url, sort_order")
      .in("model_id", missing)
      .neq("kind", "video")
      .order("sort_order", { ascending: true });
    for (const i of imgs ?? []) if (!firstImg[i.model_id]) firstImg[i.model_id] = i.url;
  }
  const withPhoto = (m: (typeof models)[number]) => ({
    ...m,
    cover_image: modelPhotoUrl(m.id, m.cover_image ?? firstImg[m.id], 560, supabaseOrigin()),
  });

  const work = workResult.data ?? [];
  const coverPaths = Array.from(
    new Set(work.map((r) => r.cover_image).filter((u): u is string => typeof u === "string" && !isRemote(u))),
  );
  const signed: Record<string, string> = {};
  if (coverPaths.length > 0) {
    const { data: urls } = await client.storage.from("work-images").createSignedUrls(coverPaths, 60 * 60);
    (urls ?? []).forEach((row, i) => {
      const path = coverPaths[i];
      if (path && row.signedUrl) signed[path] = row.signedUrl;
    });
  }

  return {
    board: board.map(withPhoto),
    newFaces: newFaces.map(withPhoto),
    work: work.map((r) => ({
      ...r,
      cover_image: r.cover_image ? (isRemote(r.cover_image) ? r.cover_image : (signed[r.cover_image] ?? null)) : null,
    })),
  };
});
