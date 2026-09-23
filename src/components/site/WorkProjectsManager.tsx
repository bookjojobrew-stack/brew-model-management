import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { WORK_CATEGORIES, type WorkProject } from "@/lib/work";
import { fieldClass, btnClass, Empty } from "@/components/site/DashboardShell";
import { WorkGalleryManager } from "@/components/site/WorkGalleryManager";
import { generateWorkDescription } from "@/lib/work-ai.functions";

const isRemote = (u: string) => /^https?:\/\//i.test(u);
const MAX_COVER_BYTES = 25 * 1024 * 1024; // matches the work-images bucket limit

function slugify(v: string) {
  return v.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** Admin manager for the Our Work page: create, edit, reorder and delete projects. */
export function WorkProjectsManager() {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [previews, setPreviews] = useState<Record<string, string>>({});

  const { data: projects = [], isLoading } = useQuery({
    queryKey: ["admin-work-projects"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("work_projects")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as WorkProject[];
    },
  });

  const refresh = () => qc.invalidateQueries({ queryKey: ["admin-work-projects"] });

  // Covers live in a private bucket, so resolve stored paths to signed preview links.
  useEffect(() => {
    const paths = projects
      .map((p) => p.cover_image)
      .filter((u): u is string => Boolean(u) && !isRemote(u!) && !previews[u!]);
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
  }, [projects, previews]);

  const srcOf = (url: string | null) => (!url ? undefined : isRemote(url) ? url : previews[url]);

  const uploadCover = async (file: File): Promise<string | null> => {
    if (file.size > MAX_COVER_BYTES) {
      toast.error(`"${file.name}" is larger than 25MB and can't be uploaded.`);
      return null;
    }
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage
      .from("work-images")
      .upload(path, file, { contentType: file.type || "image/jpeg", upsert: false });
    if (error) {
      toast.error(error.message);
      return null;
    }
    return path;
  };

  const create = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const d = Object.fromEntries(fd) as Record<string, string>;
    if (!d["title"]) return;
    setBusy(true);
    const file = fd.get("cover") as File | null;
    let cover: string | null = null;
    if (file && file.size > 0) {
      cover = await uploadCover(file);
      if (!cover) {
        setBusy(false);
        return;
      }
    }
    const { error } = await supabase.from("work_projects").insert({
      slug: slugify(d["slug"] || d["title"]!),
      title: d["title"]!,
      client: d["client"] || null,
      category: d["category"] || "Campaign",
      description: d["description"] || null,
      cover_image: cover,
      video_url: d["video_url"] || null,
      project_date: d["project_date"] || null,
      featured: d["featured"] === "on",
      published: d["published"] === "on",
      sort_order: projects.length > 0 ? Math.max(...projects.map((p) => p.sort_order)) + 1 : 0,
    });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    form.reset();
    toast.success("Project added.");
    refresh();
  };

  const save = async (project: WorkProject, e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const d = Object.fromEntries(fd) as Record<string, string>;
    setBusy(true);
    let cover = project.cover_image;
    const file = fd.get("cover") as File | null;
    if (file && file.size > 0) {
      const path = await uploadCover(file);
      if (!path) {
        setBusy(false);
        return;
      }
      if (cover && !isRemote(cover)) await supabase.storage.from("work-images").remove([cover]);
      cover = path;
    } else if (d["cover_url"]) {
      cover = d["cover_url"];
    }
    const { error } = await supabase
      .from("work_projects")
      .update({
        slug: slugify(d["slug"] || d["title"] || project.title),
        title: d["title"] || project.title,
        client: d["client"] || null,
        category: d["category"] || project.category,
        description: d["description"] || null,
        cover_image: cover,
        video_url: d["video_url"] || null,
        project_date: d["project_date"] || null,
        featured: d["featured"] === "on",
        published: d["published"] === "on",
      })
      .eq("id", project.id);
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setEditing(null);
    toast.success("Project updated.");
    refresh();
  };

  const swap = async (index: number, delta: number) => {
    const a = projects[index];
    const b = projects[index + delta];
    if (!a || !b) return;
    setBusy(true);
    await supabase.from("work_projects").update({ sort_order: b.sort_order }).eq("id", a.id);
    await supabase.from("work_projects").update({ sort_order: a.sort_order }).eq("id", b.id);
    setBusy(false);
    refresh();
  };

  const remove = async (project: WorkProject) => {
    if (!window.confirm(`Delete "${project.title}"? This removes it from the Our Work page.`)) return;
    setBusy(true);
    if (project.cover_image && !isRemote(project.cover_image)) {
      await supabase.storage.from("work-images").remove([project.cover_image]);
    }
    const { error } = await supabase.from("work_projects").delete().eq("id", project.id);
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Project deleted.");
    refresh();
  };

  const togglePublished = async (project: WorkProject) => {
    setBusy(true);
    const { error } = await supabase
      .from("work_projects")
      .update({ published: !project.published })
      .eq("id", project.id);
    setBusy(false);
    if (error) toast.error(error.message);
    else refresh();
  };

  return (
    <div className="space-y-8">
      <form onSubmit={create} className="grid gap-3 border border-border p-6 md:grid-cols-2">
        <input name="title" placeholder="Project title" aria-label="Project title" required className={fieldClass} />
        <input name="client" placeholder="Client name" aria-label="Client name" className={fieldClass} />
        <select name="category" aria-label="Category" className={fieldClass} defaultValue="Campaign">
          {WORK_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <input name="project_date" type="date" aria-label="Project date" className={fieldClass} />
        <input name="video_url" placeholder="Video link (YouTube, Vimeo, Drive)" aria-label="Video link" className={fieldClass} />
        <input name="slug" placeholder="URL slug (optional)" aria-label="URL slug" className={fieldClass} />
        <textarea
          name="description"
          placeholder="Short description"
          aria-label="Short description"
          rows={3}
          className="w-full border border-border bg-background p-3 text-sm outline-none focus:border-foreground md:col-span-2"
        />
        <AiDescription />
        <label className="block md:col-span-2">
          <span className="brew-eyebrow opacity-60">Cover photo</span>
          <input
            type="file"
            name="cover"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            className="mt-2 block w-full text-sm file:mr-4 file:border file:border-border file:bg-background file:px-4 file:py-2 file:text-xs file:uppercase file:tracking-[0.15em]"
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="published" defaultChecked /> Published
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="featured" /> Featured on homepage
        </label>
        <div className="md:col-span-2">
          <button type="submit" disabled={busy} className={btnClass}>Add project</button>
        </div>
      </form>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading projects…</p>
      ) : projects.length === 0 ? (
        <Empty>No work projects yet. Add your first campaign above.</Empty>
      ) : (
        <ul className="space-y-4">
          {projects.map((p, i) => (
            <li key={p.id} className="border border-border p-4">
              <div className="flex flex-col gap-4 sm:flex-row">
                <div className="h-28 w-full shrink-0 overflow-hidden bg-muted sm:w-40">
                  {srcOf(p.cover_image) ? (
                    <img src={srcOf(p.cover_image)} alt={p.title} className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
                      {p.cover_image ? "Loading…" : "No cover"}
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="brew-eyebrow opacity-60">
                    #{i + 1} · {p.category}{p.featured ? " · Featured" : ""}{p.published ? "" : " · Hidden"}
                  </p>
                  <h3 className="mt-1 text-lg">{p.title}</h3>
                  {p.client ? <p className="text-sm text-muted-foreground">{p.client}</p> : null}
                  <div className="mt-3 flex flex-wrap gap-4 text-xs uppercase tracking-[0.15em]">
                    <button type="button" disabled={busy || i === 0} onClick={() => swap(i, -1)} className="underline underline-offset-4 disabled:opacity-30">Up</button>
                    <button type="button" disabled={busy || i === projects.length - 1} onClick={() => swap(i, 1)} className="underline underline-offset-4 disabled:opacity-30">Down</button>
                    <button type="button" disabled={busy} onClick={() => setEditing(editing === p.id ? null : p.id)} className="underline underline-offset-4">
                      {editing === p.id ? "Close" : "Edit"}
                    </button>
                    <button type="button" disabled={busy} onClick={() => togglePublished(p)} className="underline underline-offset-4">
                      {p.published ? "Unpublish" : "Publish"}
                    </button>
                    <button type="button" disabled={busy} onClick={() => remove(p)} className="underline underline-offset-4 opacity-70">Delete</button>
                  </div>
                </div>
              </div>

              {editing === p.id ? (
                <form onSubmit={(e) => save(p, e)} className="mt-5 grid gap-3 border-t border-border pt-5 md:grid-cols-2">
                  <input name="title" defaultValue={p.title} aria-label="Project title" className={fieldClass} />
                  <input name="client" defaultValue={p.client ?? ""} placeholder="Client name" aria-label="Client name" className={fieldClass} />
                  <select name="category" defaultValue={p.category} aria-label="Category" className={fieldClass}>
                    {WORK_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <input name="project_date" type="date" defaultValue={p.project_date ?? ""} aria-label="Project date" className={fieldClass} />
                  <input name="video_url" defaultValue={p.video_url ?? ""} placeholder="Video link" aria-label="Video link" className={fieldClass} />
                  <input name="slug" defaultValue={p.slug} aria-label="URL slug" className={fieldClass} />
                  <textarea
                    name="description"
                    defaultValue={p.description ?? ""}
                    rows={3}
                    aria-label="Short description"
                    className="w-full border border-border bg-background p-3 text-sm outline-none focus:border-foreground md:col-span-2"
                  />
                  <AiDescription />
                  <label className="block">
                    <span className="brew-eyebrow opacity-60">Replace cover photo</span>
                    <input
                      type="file"
                      name="cover"
                      accept="image/jpeg,image/jpg,image/png,image/webp"
                      className="mt-2 block w-full text-sm file:mr-4 file:border file:border-border file:bg-background file:px-4 file:py-2 file:text-xs file:uppercase file:tracking-[0.15em]"
                    />
                  </label>
                  <input
                    name="cover_url"
                    placeholder="Or paste an image link"
                    aria-label="Cover image link"
                    className={fieldClass}
                  />
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" name="published" defaultChecked={p.published} /> Published
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" name="featured" defaultChecked={p.featured} /> Featured on homepage
                  </label>
                  <div className="md:col-span-2">
                    <button type="submit" disabled={busy} className={btnClass}>Save changes</button>
                  </div>
                </form>
              ) : null}

              {editing === p.id ? <WorkGalleryManager projectId={p.id} title={p.title} /> : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Turns rough shoot notes into a polished editorial description.
 * Reads the surrounding form so it works in both the add and edit forms.
 */
function AiDescription() {
  const [busy, setBusy] = useState(false);
  const [notes, setNotes] = useState("");

  const run = async (event: React.MouseEvent<HTMLButtonElement>) => {
    const form = event.currentTarget.closest("form");
    if (!form) return;
    const get = (name: string) =>
      (form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | null)?.value ?? "";
    const title = get("title").trim();
    if (!title) {
      toast.error("Add a project title first.");
      return;
    }
    setBusy(true);
    try {
      const result = await generateWorkDescription({
        data: {
          title,
          client: get("client") || null,
          category: get("category") || null,
          notes: notes || null,
        },
      });
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      const field = form.elements.namedItem("description") as HTMLTextAreaElement | null;
      if (field) field.value = result.description;
      toast.success("Description written. Edit it before saving if you like.");
    } catch {
      toast.error("The description could not be generated. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="md:col-span-2">
      <input
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Optional notes for the writer: mood, location, models, what happened"
        aria-label="Notes for the description writer"
        className={fieldClass}
      />
      <button
        type="button"
        onClick={run}
        disabled={busy}
        className="mt-2 text-xs uppercase tracking-[0.15em] underline underline-offset-4 disabled:opacity-40"
      >
        {busy ? "Writing..." : "Write description with AI"}
      </button>
    </div>
  );
}
