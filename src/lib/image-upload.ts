import { supabase } from "@/integrations/supabase/client";

export const ACCEPTED_IMAGE_TYPES = ".jpg,.jpeg,.heic,.heif";
export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024; // 20MB
export const MIN_WIDTH = 1200;
export const MIN_HEIGHT = 1800;

const EXT_RE = /\.(jpe?g|heic|heif)$/i;

export function isHeic(file: File) {
  return /\.(heic|heif)$/i.test(file.name) || /heic|heif/i.test(file.type);
}

export function validateFile(file: File): string | null {
  if (!EXT_RE.test(file.name)) return "Please upload a JPG, JPEG or HEIC image.";
  if (file.size > MAX_UPLOAD_BYTES) return "Image must be 20MB or smaller.";
  return null;
}

async function readDimensions(file: File): Promise<{ width: number; height: number } | null> {
  if (isHeic(file)) return null;
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

/** Downscale to a max edge and re-encode as JPEG for fast loading. Originals stay untouched. */
async function compress(file: File, maxEdge = 1600, quality = 0.82): Promise<Blob | null> {
  if (isHeic(file) || typeof document === "undefined") return null;
  const dims = await readDimensions(file);
  if (!dims) return null;
  const scale = Math.min(1, maxEdge / Math.max(dims.width, dims.height));
  const w = Math.round(dims.width * scale);
  const h = Math.round(dims.height * scale);
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement | null>((resolve) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => resolve(null);
      el.src = url;
    });
    if (!img) return null;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, w, h);
    return await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), "image/jpeg", quality),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

export type UploadedImage = {
  originalPath: string;
  webPath: string;
  lowResolution: boolean;
};

/**
 * Uploads the untouched original for admin review plus a compressed web version.
 * `folder` must be a UUID (storage policies scope anonymous uploads by UUID folder).
 */
export async function uploadApplicationImage(
  folder: string,
  label: "headshot" | "fullbody",
  file: File,
): Promise<UploadedImage> {
  const dims = await readDimensions(file);
  const lowResolution = !!dims && (dims.width < MIN_WIDTH || dims.height < MIN_HEIGHT);

  const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
  const base = `${folder}/${label}-${Date.now()}`;
  const originalPath = `${base}-original.${ext}`;

  const { error } = await supabase.storage
    .from("submissions")
    .upload(originalPath, file, { contentType: file.type || "image/jpeg", upsert: false });
  if (error) throw error;

  let webPath = originalPath;
  const small = await compress(file);
  if (small && small.size < file.size) {
    const webCandidate = `${base}-web.jpg`;
    const { error: webError } = await supabase.storage
      .from("submissions")
      .upload(webCandidate, small, { contentType: "image/jpeg", upsert: false });
    if (!webError) webPath = webCandidate;
  }

  return { originalPath, webPath, lowResolution };
}
