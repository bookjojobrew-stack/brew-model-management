import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { btnClass, fieldClass } from "@/components/site/DashboardShell";

const isRemote = (u: string) => /^https?:\/\//i.test(u);
const MAX_BYTES = 25 * 1024 * 1024; // matches the work-images bucket limit

export type WorkImage = {
  id: string;
  project_id: string;
  url: string;
  alt: string | null;
  sort_order: number;
};

/** Admin gallery controls for one Our Work project: upload, reorder, replace, delete. */
export function WorkGalleryManager({ projectId, title }: { projectId: string; title: string }) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [previews, setPreviews] = useState<Record<string, string>>({});

  const { data: images = [], isLoading } = useQuery({
    queryKey: ["admin-work-images", projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("work_project_images")
        .select("id, project_id, url, alt, sort_order")
        .eq("project_id", projectId)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return (data ?? []) as WorkImage[];
    },
  });

  const refresh = () => qc.invalidateQueries({ queryKey: ["admin-work-images", projectId] });

  // Photos live in a private bucket, so stored paths need short lived signed links.
  useEffect(() => {
    const paths = images.map((i) => i.url).filter((u) => !isRemote(u) && !previews[u]);
    if (paths.length === 0) return;
    let active = true;
    void supabase.storage
      .from("work-images")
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

  const upload = async (file: File): Promise<string | null> => {
    if (file.size > MAX_BYTES) {
      toast.error(`"${file.name}" is larger than 25MB and can't be uploaded.`);
      return null;
    }
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
    const path = `gallery/${projectId}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage
      .from("work-images")
      .upload(path, file, { contentType: file.type || "image/jpeg", upsert: false });
    if (error) {
      toast.error(error.message);
      return null;
    }
    return path;
  };

  const addFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    let saved = 0;
    let order = images.length > 0 ? Math.max(...images.map((i) => i.sort_order)) + 1 : 0;
    for (const file of Array.from(files)) {
      const path = await upload(file);
      if (!path) continue;
      const { error } = await supabase
        .from("work_project_images")
        .insert({ project_id: projectId, url: path, alt: title, sort_order: order });
      if (error) {
        toast.error(error.message);
        await supabase.storage.from("work-images").remove([path]);
        continue;
      }
      order += 1;
      saved += 1;
    }
    setBusy(false);
    if (saved === 0) toast.error("Nothing was uploaded, please try again.");
    else toast.success(`${saved} photo${saved === 1 ? "" : "s"} added.`);
    refresh();
  };

  const replace = async (image: WorkImage, file: File | null) => {
    if (!file) return;
    setBusy(true);
    const path = await upload(file);
    if (path) {
      const { error } = await supabase
        .from("work_project_images")
        .update({ url: path })
        .eq("id", image.id);
      if (error) toast.error(error.message);
      else {
        if (!isRemote(image.url)) await supabase.storage.from("work-images").remove([image.url]);
        toast.success("Photo replaced.");
      }
    }
    setBusy(false);
    refresh();
  };

  const swap = async (index: number, delta: number) => {
    const a = images[index];
    const b = images[index + delta];
    if (!a || !b) return;
    setBusy(true);
    await supabase.from("work_project_images").update({ sort_order: b.sort_order }).eq("id", a.id);
    await supabase.from("work_project_images").update({ sort_order: a.sort_order }).eq("id", b.id);
    setBusy(false);
    refresh();
  };

  const remove = async (image: WorkImage) => {
    if (!window.confirm("Delete this photo?")) return;
    setBusy(true);
    const { error } = await supabase.from("work_project_images").delete().eq("id", image.id);
    if (error) toast.error(error.message);
    else {
      if (!isRemote(image.url)) await supabase.storage.from("work-images").remove([image.url]);
      toast.success("Photo deleted.");
    }
    setBusy(false);
    refresh();
  };

  const saveAlt = async (image: WorkImage, alt: string) => {
    if (alt === (image.alt ?? "")) return;
    const { error } = await supabase
      .from("work_project_images")
      .update({ alt: alt || null })
      .eq("id", image.id);
    if (error) toast.error(error.message);
    else refresh();
  };

  return (
    <div className="mt-5 border-t border-border pt-5">
      <p className="brew-eyebrow opacity-60">Project gallery</p>

      <label className="mt-3 block">
        <span className="sr-only">Add gallery photos</span>
        <input
          type="file"
          multiple
          disabled={busy}
          accept="image/jpeg,image/jpg,image/png,image/webp"
          onChange={(e) => {
            void addFiles(e.target.files);
            e.currentTarget.value = "";
          }}
          className="block w-full text-sm file:mr-4 file:border file:border-border file:bg-background file:px-4 file:py-2 file:text-xs file:uppercase file:tracking-[0.15em]"
        />
      </label>

      {isLoading ? (
        <p className="mt-3 text-sm text-muted-foreground">Loading photos...</p>
      ) : images.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">No gallery photos yet.</p>
      ) : (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((img, i) => (
            <li key={img.id} className="border border-border p-3">
              <div className="aspect-[3/4] w-full overflow-hidden bg-muted">
                {srcOf(img.url) ? (
                  <img
                    src={srcOf(img.url)}
                    alt={img.alt ?? title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
                    Loading...
                  </div>
                )}
              </div>
              <input
                defaultValue={img.alt ?? ""}
                placeholder="Photo caption"
                aria-label="Photo caption"
                onBlur={(e) => void saveAlt(img, e.target.value)}
                className={`${fieldClass} mt-3`}
              />
              <div className="mt-3 flex flex-wrap gap-3 text-xs uppercase tracking-[0.15em]">
                <button
                  type="button"
                  disabled={busy || i === 0}
                  onClick={() => swap(i, -1)}
                  className="underline underline-offset-4 disabled:opacity-30"
                >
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
                <label className="cursor-pointer underline underline-offset-4">
                  Replace
                  <input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    disabled={busy}
                    onChange={(e) => {
                      void replace(img, e.target.files?.[0] ?? null);
                      e.currentTarget.value = "";
                    }}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => remove(img)}
                  className="underline underline-offset-4 opacity-70"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-3 text-xs text-muted-foreground">
        JPG, PNG or WEBP, up to 25MB each. Photos show on the Our Work page in this order.
      </p>
      <button type="button" className={`${btnClass} sr-only`} tabIndex={-1} aria-hidden="true" />
    </div>
  );
}
