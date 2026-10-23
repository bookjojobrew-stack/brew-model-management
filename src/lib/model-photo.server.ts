import { supabaseAdmin } from '@/integrations/supabase/client.server'
import { storagePath } from './security-utils'
import { MODEL_PHOTO_WIDTHS } from './model-photo'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const QUALITY: Record<number, number> = { 560: 62, 1200: 72 }

/**
 * Serve a published, non-archived model's own photo at one of the fixed widths.
 * The model id is the first folder of the storage path, so a path can only ever
 * resolve to photos stored under a model that is currently visible.
 */
export async function getModelPhoto(rawPath: string, width: number): Promise<{ body: Uint8Array<ArrayBuffer>; type: string } | null> {
  if (!(MODEL_PHOTO_WIDTHS as readonly number[]).includes(width)) return null
  const path = storagePath(rawPath.slice(0, 400), 'model-images', process.env['SUPABASE_URL'] ?? '')
  const modelId = path?.split('/')[0] ?? ''
  if (!path || !UUID.test(modelId)) return null

  const { data: model, error } = await supabaseAdmin.from('models')
    .select('id').eq('id', modelId).eq('published', true).eq('archived', false).maybeSingle()
  if (error) throw error
  if (!model) return null

  const { data: file, error: downloadError } = await supabaseAdmin.storage.from('model-images').download(path)
  if (downloadError || !file) return null
  // Videos share the bucket; this route only ever serves photos.
  if (file.type && !file.type.startsWith('image/')) return null

  const bytes = new Uint8Array(await file.arrayBuffer())
  try {
    const { fitJpeg } = await import('./image-resize.server')
    return { body: await fitJpeg(bytes, width, Math.round((width * 4) / 3), QUALITY[width] ?? 70), type: 'image/jpeg' }
  } catch (resizeError) {
    // A format Photon cannot decode still displays, just at full size.
    console.error('Model photo resize failed', resizeError)
    return { body: bytes, type: file.type || 'image/jpeg' }
  }
}
