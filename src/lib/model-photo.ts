import { storagePath } from './security-utils'

/** Fixed sizes keep the photo route's cache small and stop arbitrary resize requests. */
export const MODEL_PHOTO_WIDTHS = [560, 1200] as const
export type ModelPhotoWidth = (typeof MODEL_PHOTO_WIDTHS)[number]

/**
 * Stable, cacheable URL for a model's stored photo. The same photo always gets the
 * same URL, unlike signed links, so browsers and the edge can reuse it across visits.
 * Returns null for storage paths outside the model's own folder.
 */
export function modelPhotoUrl(modelId: string, value: string | null | undefined, width: ModelPhotoWidth, origin: string): string | null {
  if (!value) return null
  const path = storagePath(value, 'model-images', origin)
  // Photos hosted elsewhere pass through unchanged.
  if (!path) return /^https?:\/\//i.test(value) ? value : null
  if (path.split('/')[0] !== modelId) return null
  return `/api/public/model-photo?w=${width}&p=${encodeURIComponent(path)}`
}
