import { supabaseAdmin } from '@/integrations/supabase/client.server'
import { storagePath } from './security-utils'

/** Resolve only a current, published model's own cover, never a caller-supplied path. */
export async function getModelShareImage(slug: string): Promise<Blob | null> {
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
  const { data, error: downloadError } = await supabaseAdmin.storage.from('model-images')
    .download(path, { transform: { width: 1200, height: 630, resize: 'contain', quality: 80, format: 'origin' } })
  if (downloadError) { console.error('Model share image download failed', downloadError); return null }
  return data
}