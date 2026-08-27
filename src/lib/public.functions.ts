import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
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
  "id, slug, name, categories, location, bio, cover_image, height, bust, waist, hips, shoe, hair, eyes, dress_size, age, instagram, tiktok, availability, show_availability, featured, new_face, sort_order";

export const listPublicModels = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient()
    .from("models")
    .select(MODEL_COLUMNS)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw new Error(error.message);
  return data ?? [];
});

export const getPublicModel = createServerFn({ method: "GET" })
  .inputValidator((data: { slug: string }) => ({ slug: String(data.slug).slice(0, 120) }))
  .handler(async ({ data }) => {
    const supabase = publicClient();
    const { data: model, error } = await supabase
      .from("models")
      .select(MODEL_COLUMNS)
      .eq("slug", data.slug)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!model) return null;
    const { data: images } = await supabase
      .from("model_images")
      .select("id, url, alt, kind, sort_order")
      .eq("model_id", model.id)
      .order("sort_order", { ascending: true });
    return { model, images: images ?? [] };
  });

export const getSiteSettings = createServerFn({ method: "GET" }).handler(async () => {
  const { data } = await publicClient().from("site_settings").select("key, value");
  const map: Record<string, Record<string, string>> = {};
  for (const row of data ?? []) map[row.key] = (row.value ?? {}) as Record<string, string>;
  return map;
});
