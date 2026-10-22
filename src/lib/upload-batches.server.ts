import { supabaseAdmin } from '@/integrations/supabase/client.server'
export async function tokenHash(token: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
}
export async function claimUploadBatch(id: string, token: string, requireFresh = true) {
  let claim = supabaseAdmin.from('submission_upload_batches').update({ used_at: new Date().toISOString() }).eq('id', id).eq('token_hash', await tokenHash(token)).is('used_at', null)
  if (requireFresh) claim = claim.gt('expires_at', new Date().toISOString())
  const { data, error } = await claim.select('paths, folder').maybeSingle()
  if (error) { console.error('upload claim failed', error); throw new Error('Could not check uploaded photos. Please try again.') }
  return data
}
export async function removeUploads(paths: string[]) {
  if (!paths.length) return
  const { error } = await supabaseAdmin.storage.from('submissions').remove(paths)
  if (error) { console.error('submission photo cleanup failed', error); throw new Error('The application was not saved and its photos could not be removed. Please contact the agency.') }
}
