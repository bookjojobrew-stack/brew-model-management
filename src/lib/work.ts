export const WORK_CATEGORIES = [
  "Campaign",
  "Fashion Shoot",
  "Editorial",
  "Video",
  "Brand Collaboration",
] as const;

export type WorkGalleryImage = { id: string; url: string; alt: string | null };

export type WorkProject = {
  images?: WorkGalleryImage[];
  id: string;
  slug: string;
  title: string;
  client: string | null;
  category: string;
  description: string | null;
  cover_image: string | null;
  video_url: string | null;
  project_date: string | null;
  featured: boolean;
  published: boolean;
  sort_order: number;
};

/**
 * Turns a YouTube, Vimeo or Google Drive link into an embeddable player URL.
 * Anything else returns null so the caller can fall back to a plain link.
 */
export function embedUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const url = raw.trim();
  const yt =
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i.exec(
      url,
    );
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vimeo = /vimeo\.com\/(?:video\/)?(\d+)/i.exec(url);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  const drive = /drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/i.exec(url);
  if (drive) return `https://drive.google.com/file/d/${drive[1]}/preview`;
  return null;
}

/** Uses YouTube's standard project artwork when an admin has not uploaded a cover. */
export function videoThumbnailUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const match =
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i.exec(
      raw.trim(),
    );
  return match?.[1] ? `https://i.ytimg.com/vi/${match[1]}/hqdefault.jpg` : null;
}

export function workDateLabel(value: string | null | undefined) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}
