import { supabase } from "@/integrations/supabase/client";
import { createSubmissionUploadUrls, discardSubmissionUploads } from "@/lib/uploads.functions";


export const ACCEPTED_IMAGE_TYPES = ".jpg,.jpeg,.png,.webp,.heic,.heif";
export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024; // 50MB, matches submissions bucket limit
export const MIN_WIDTH = 1200;
export const MIN_HEIGHT = 1800;

const EXT_RE = /\.(jpe?g|png|webp|heic|heif)$/i;

export function isHeic(file: File) {
  return /\.(heic|heif)$/i.test(file.name) || /heic|heif/i.test(file.type);
}

export function validateFile(file: File): string | null {
  if (!EXT_RE.test(file.name)) return "Please upload a JPG, JPEG, PNG, WebP, HEIC or HEIF image.";
  if (file.size > MAX_UPLOAD_BYTES) return "Image must be 50MB or smaller.";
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

const extOf = (file: File) => {
  const raw = (file.name.split(".").pop() || "jpg").toLowerCase();
  return ["jpg", "jpeg", "png", "webp", "heic", "heif"].includes(raw) ? raw : "jpg";
};

/**
 * Uploads the untouched original for admin review plus a compressed web version.
 * Storage paths are issued server-side as signed upload URLs, so callers can never
 * write into another submitter's folder.
 */
export async function uploadApplicationImages(files: {
  headshot: File;
  fullbody: File;
}): Promise<{ headshot: UploadedImage; fullbody: UploadedImage; upload_batch_id: string; upload_token: string }> {
  const labels = ["headshot", "fullbody"] as const;

  const prepared = await Promise.all(
    labels.map(async (label) => {
      const file = files[label];
      const dims = await readDimensions(file);
      const small = await compress(file);
      return {
        label,
        file,
        web: small && small.size < file.size ? small : null,
        lowResolution: !!dims && (dims.width < MIN_WIDTH || dims.height < MIN_HEIGHT),
      };
    }),
  );

  const request = prepared.flatMap((p) => [
    { label: p.label, variant: "original" as const, ext: extOf(p.file) as never },
    ...(p.web ? [{ label: p.label, variant: "web" as const, ext: "jpg" as never }] : []),
  ]);

  const { uploads, upload_batch_id, upload_token } = await createSubmissionUploadUrls({ data: { files: request } });
  const byKey = new Map(uploads.map((u) => [u.key, u]));

  const result = {} as { headshot: UploadedImage; fullbody: UploadedImage };
  try {
  for (const p of prepared) {
    const original = byKey.get(`${p.label}:original`);
    if (!original) throw new Error("Upload could not be prepared.");
    const { error } = await supabase.storage
      .from("submissions")
      .uploadToSignedUrl(original.path, original.token, p.file, {
        contentType: p.file.type || ({ jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", heic: "image/heic", heif: "image/heif" } as Record<string, string>)[extOf(p.file)] || "image/jpeg",
      });
    if (error) throw error;

    let webPath = original.path;
    const web = byKey.get(`${p.label}:web`);
    if (p.web && web) {
      const { error: webError } = await supabase.storage
        .from("submissions")
        .uploadToSignedUrl(web.path, web.token, p.web, { contentType: "image/jpeg" });
      if (webError) throw webError;
      webPath = web.path;
    }

    result[p.label] = { originalPath: original.path, webPath, lowResolution: p.lowResolution };
  }
  } catch (error) {
    await discardSubmissionUploads({ data: { upload_batch_id, upload_token } });
    throw error;
  }
  return { ...result, upload_batch_id, upload_token };
}

