import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export type GalleryImage = {
  id: string;
  model_id: string;
  url: string;
  alt: string | null;
  kind: string;
  sort_order: number;
};

const isRemote = (u: string) => /^https?:\/\//i.test(u);

/** Admin gallery manager: upload, reorder, caption and remove a model's portfolio photos. */
export function ModelGalleryManager({ modelId, modelName }: { modelId: string; modelName: string }) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [previews, setPreviews] = useState<Record<string, string>>({});

  const { data: images = [], isLoading } = useQuery({
    queryKey: ["model-gallery", modelId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("model_images")
        .select("id, model_id, url, alt, kind, sort_order")
        .eq("model_id", modelId)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return (data ?? []) as GalleryImage[];
    },
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["model-gallery", modelId] });
  };

  // Private bucket: resolve storage paths to short-lived signed URLs for preview.
  useEffect(() => {
    const paths = images.map((i) => i.url).filter((u) => !isRemote(u) && !previews[u]);
    if (paths.length === 0) return;
    let active = true;
    void supabase.storage
      .from("model-images")
      .createSignedUrls(paths, 3600)
      .then(({ data }) => {
        if (!active || !data) return;
        const next: Record<string, string> = {};
        data.forEach((row, i) => {
          const path = paths[i]!;
          if (row.signedUrl) next[path] = row.signedUrl;
        });
        setPreviews((prev) => ({ ...prev, ...next }));
      });
    return () => {
      active = false;
    };
  }, [images, previews]);

  const srcOf = (url: string) => (isRemote(url) ? url : previews[url]);

  const MAX_GALLERY_BYTES = 200 * 1024 * 1024; // 200MB, matches model-images bucket limit
  const VIDEO_EXT = /\.(mp4|mov|webm|m4v)$/i;
  const isVideoUrl = (u: string) => VIDEO_EXT.test(u) || /youtube\.com|youtu\.be|vimeo\.com|drive\.google\.com/i.test(u);

  const upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    const tooLarge = files.filter((f) => f.size > MAX_GALLERY_BYTES);
    if (tooLarge.length > 0) {
      toast.error(
        tooLarge.length === 1
          ? `“${tooLarge[0]!.name}” is larger than 200MB and can't be uploaded.`
          : `${tooLarge.length} files are larger than 200MB and can't be uploaded.`,
      );
    }
    const valid = files.filter((f) => f.size <= MAX_GALLERY_BYTES);
    if (valid.length === 0) {
      e.target.value = "";
      return;
    }
    setBusy(true);
    let saved = 0;
    let order = images.length > 0 ? Math.max(...images.map((i) => i.sort_order)) + 1 : 0;
    for (const file of valid) {
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
      const path = `${modelId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("model-images")
        .upload(path, file, { contentType: file.type || "image/jpeg", upsert: false });
      if (upErr) {
        toast.error(upErr.message);
        continue;
      }
      const { error } = await supabase.from("model_images").insert({
        model_id: modelId,
        url: path,
        alt: file.type.startsWith("video/") ? `${modelName} portfolio video` : `${modelName} portfolio photo`,
        kind: file.type.startsWith("video/") ? "video" : "editorial",
        sort_order: order,
      });
      if (error) toast.error(error.message);
      else saved += 1;
      order += 1;
    }
    setBusy(false);
    e.target.value = "";
    if (saved > 0) toast.success(saved === 1 ? "Uploaded." : `${saved} files uploaded.`);
    else toast.error("Nothing was uploaded, please try again.");
    refresh();
  };

  const addByUrl = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (!d["url"]) return;
    setBusy(true);
    const { error } = await supabase.from("model_images").insert({
      model_id: modelId,
      url: d["url"]!,
      alt: d["alt"] || `${modelName} portfolio photo`,
      kind: isVideoUrl(d["url"]!) ? "video" : "editorial",
      sort_order: images.length > 0 ? Math.max(...images.map((i) => i.sort_order)) + 1 : 0,
    });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    form.reset();
    toast.success(isVideoUrl(d["url"]!) ? "Video added." : "Photo added.");
    refresh();
  };

  const swap = async (index: number, delta: number) => {
    const a = images[index];
    const b = images[index + delta];
    if (!a || !b) return;
    setBusy(true);
    await supabase.from("model_images").update({ sort_order: b.sort_order }).eq("id", a.id);
    await supabase.from("model_images").update({ sort_order: a.sort_order }).eq("id", b.id);
    setBusy(false);
    refresh();
  };

  const saveAlt = async (id: string, alt: string) => {
    const { error } = await supabase.from("model_images").update({ alt }).eq("id", id);
    if (error) toast.error(error.message);
    else refresh();
  };

  const remove = async (img: GalleryImage) => {
    setBusy(true);
    if (!isRemote(img.url)) await supabase.storage.from("model-images").remove([img.url]);
    const { error } = await supabase.from("model_images").delete().eq("id", img.id);
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Photo removed.");
    refresh();
  };

  const setCover = async (img: GalleryImage) => {
    const src = srcOf(img.url);
    if (!src) return;
    const { error } = await supabase.from("models").update({ cover_image: img.url }).eq("id", modelId);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Cover photo updated.");
    qc.invalidateQueries({ queryKey: ["admin-dashboard"] });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-3 border border-border p-6 md:grid-cols-2">
        <label className="block">
          <span className="brew-eyebrow opacity-60">Upload photos or video</span>
          <input
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp,video/mp4,video/quicktime,video/webm"
            multiple
            disabled={busy}
            onChange={upload}
            className="mt-2 block w-full text-sm file:mr-4 file:border file:border-border file:bg-background file:px-4 file:py-2 file:text-xs file:uppercase file:tracking-[0.15em]"
          />
        </label>
        <form onSubmit={addByUrl} className="flex flex-col gap-2">
          <span className="brew-eyebrow opacity-60">Or paste a photo, video or Google Drive link</span>
          <input
            name="url"
            placeholder="https://… (YouTube, Vimeo, Google Drive or a direct file)"
            aria-label="Photo or video link"
            className="h-11 w-full border border-border bg-background px-3 text-sm outline-none focus:border-foreground"
          />
          <button
            type="submit"
            disabled={busy}
            className="h-11 bg-foreground px-6 text-xs uppercase tracking-[0.2em] text-background disabled:opacity-50"
          >
            Add item
          </button>
        </form>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading gallery…</p>
      ) : images.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No gallery photos for {modelName} yet, uploads appear on their public profile immediately.
        </p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((img, i) => (
            <li key={img.id} className="border border-border p-3">
              <div className="aspect-[3/4] w-full overflow-hidden bg-muted">
                {img.kind === "video" ? (
                  isRemote(img.url) && !VIDEO_EXT.test(img.url) ? (
                    <div className="flex h-full items-center justify-center px-3 text-center text-xs uppercase tracking-[0.15em] text-muted-foreground">
                      Video link
                    </div>
                  ) : srcOf(img.url) ? (
                    <video src={srcOf(img.url)} controls playsInline preload="metadata" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs uppercase tracking-[0.15em] text-muted-foreground">
                      Loading…
                    </div>
                  )
                ) : srcOf(img.url) ? (
                  <img src={srcOf(img.url)} alt={img.alt ?? ""} className="h-full w-full object-cover" loading="lazy" />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs uppercase tracking-[0.15em] text-muted-foreground">
                    Loading…
                  </div>
                )}
              </div>
              <input
                aria-label="Caption"
                defaultValue={img.alt ?? ""}
                onBlur={(e) => {
                  if (e.target.value !== (img.alt ?? "")) saveAlt(img.id, e.target.value);
                }}
                placeholder="Caption / alt text"
                className="mt-3 h-10 w-full border border-border bg-background px-3 text-sm outline-none focus:border-foreground"
              />
              <div className="mt-3 flex flex-wrap gap-4 text-xs uppercase tracking-[0.15em]">
                <span className="opacity-50">#{i + 1}</span>
                <button type="button" disabled={busy || i === 0} onClick={() => swap(i, -1)} className="underline underline-offset-4 disabled:opacity-30">
                  Up
                </button>
                <button
                  type="button"
                  disabled={busy || i === images.length - 1}
                  onClick={() => swap(i, 1)}
                  className="underline underline-offset-4 disabled:opacity-30"
                >
                  Down
                </button>
                {img.kind !== "video" && (
                  <button type="button" disabled={busy} onClick={() => setCover(img)} className="underline underline-offset-4">
                    Set cover
                  </button>
                )}
                <button type="button" disabled={busy} onClick={() => remove(img)} className="underline underline-offset-4 opacity-70">
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
