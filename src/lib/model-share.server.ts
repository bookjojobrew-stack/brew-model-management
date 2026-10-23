import { supabaseAdmin } from '@/integrations/supabase/client.server'
import { storagePath } from './security-utils'

/** Resolve only a current, published model's own cover, never a caller-supplied path. */
export async function getModelShareImage(slug: string): Promise<{ body: Uint8Array<ArrayBuffer>; type: string } | null> {
  const { data: model, error } = await supabaseAdmin.from('models')
    .select('id,cover_image').eq('slug', slug).eq('published', true).eq('archived', false).maybeSingle()
  if (error) throw error
  if (!model) return null
  let cover = model.cover_image
  if (!cover) {
    const { data, error: galleryError } = await supabaseAdmin.from('model_images')
      .select('url').eq('model_id', model.id).neq('kind', 'video').order('sort_order').limit(1).maybeSingle()
    if (galleryError) throw galleryError
    cover = data?.url ?? null
  }
  const origin = process.env['SUPABASE_URL'] ?? ''
  const path = storagePath(cover, 'model-images', origin)
  if (!path || path.split('/')[0] !== model.id) return null
  const { data: file, error: downloadError } = await supabaseAdmin.storage.from('model-images').download(path)
  if (downloadError || !file) { console.error('Model share image download failed', downloadError); return null }
  if (file.type && !file.type.startsWith('image/')) return null
  const bytes = new Uint8Array(await file.arrayBuffer())
  try {
    const { letterboxJpeg } = await import('./image-resize.server')
    // 1200x630 link preview, photo centred on the brand ink background.
    return { body: await letterboxJpeg(bytes, 1200, 630, 80, [10, 10, 10]), type: 'image/jpeg' }
  } catch (resizeError) {
    console.error('Model share image resize failed', resizeError)
    return { body: bytes, type: file.type || 'image/jpeg' }
  }
}
