import { storagePath } from "./security-utils";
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

/**
 * Gallery photos live in a private bucket, so storage paths become short-lived signed URLs.
 * Signed links are resized and re-compressed on delivery so phones download far fewer bytes.
 */
async function signPaths(
  client: ReturnType<typeof publicClient>,
  urls: (string | null | undefined)[],
  transform: { width: number; quality: number } = { width: 900, quality: 68 },
  bucket = "model-images",
): Promise<Record<string, string>> {
  const origin = process.env["SUPABASE_URL"] ?? "";
  const entries = urls.flatMap((url) => {
    if (!url) return [];
    const path = storagePath(url, bucket, origin);
    return path ? [{ url, path }] : [];
  });
  let paths = [...new Set(entries.map((entry) => entry.path))];
  if (paths.length === 0) return {};
  if (bucket === "model-images") {
    const ids = [...new Set(paths.map((path) => path.split('/')[0]).filter((id): id is string => typeof id === 'string' && /^[0-9a-f-]{36}$/i.test(id)))];
    if (!ids.length) return {};
    const { data: visible, error } = await client.from("models").select("id").in("id", ids).eq("published", true).eq("archived", false);
    if (error) { console.error('photo visibility check failed', error); throw new Error('Could not check model photos.'); }
    const allowed = new Set((visible ?? []).map((model) => model.id));
    paths = paths.filter((path) => allowed.has(path.split('/')[0] ?? ''));
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    client = supabaseAdmin;
  }
  const map: Record<string, string> = {};
  // Stored photos are normalised to a 3:4 portrait, so ask the image service for a
  // proportional 3:4 box. Width alone makes the renderer crop instead of scale.
  const sized = {
    width: transform.width,
    height: Math.round((transform.width * 4) / 3),
    resize: "contain" as const,
    quality: transform.quality,
  };
  // Do not probe each signed image with a second server-side HEAD request.
  // Those probes kept SSR open through avoidable upstream connections and
  // surfaced cancelled mobile navigations as Node's `abortIncoming` error.
  const results = await Promise.all(
    paths.map(async (path) => {
      const { data, error: signingError } = await client.storage
        .from(bucket)
        .createSignedUrl(path, 60 * 60, { transform: sized });

      if (data?.signedUrl) return [path, data.signedUrl] as const;
      const { data: plain, error: plainError } = await client.storage.from(bucket).createSignedUrl(path, 60 * 60);
      if (plainError) console.error('photo signing failed', plainError, signingError);
      return [path, plain?.signedUrl ?? null] as const;
    }),
  );
  for (const [path, url] of results) if (url) for (const entry of entries) if (entry.path === path) map[entry.url] = url;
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
  const rows = base.map((m) => ({ ...m, cover_image: m.cover_image ?? firstImg[m.id] ?? null }));
  const signed = await signPaths(client, rows.map((m) => m.cover_image), { width: 560, quality: 62 });
  return rows.map((m) => ({
    ...m,
    cover_image: m.cover_image
      ? (signed[m.cover_image] ?? (isRemote(m.cover_image) && !storagePath(m.cover_image, "model-images", process.env["SUPABASE_URL"] ?? "") ? m.cover_image : null))
      : m.cover_image,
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
    const signed = await signPaths(supabase, [model.cover_image, ...rows.map((i) => i.url)], { width: 1200, quality: 72 });
    return {
      model: {
        ...model,
        cover_image: model.cover_image
          ? (signed[model.cover_image] ?? (isRemote(model.cover_image) && !storagePath(model.cover_image, "model-images", process.env["SUPABASE_URL"] ?? "") ? model.cover_image : null))
          : model.cover_image,
      },
      images: rows
        .map((i) => ({ ...i, url: signed[i.url] ?? (isRemote(i.url) && !storagePath(i.url, "model-images", process.env["SUPABASE_URL"] ?? "") ? i.url : "") }))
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
