import { createServerFn } from '@tanstack/react-start'
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware'
import { storagePath } from './security-utils'
import { z } from 'zod'

const pathsSchema = z.object({ paths: z.array(z.string().max(400)).max(40) })

/** Admin-only: turn private submission storage paths into short-lived signed URLs. */
export const signSubmissionPaths = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => pathsSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { supabase } = context
    const { data: roles, error: roleError } = await supabase.from('user_roles').select('role').eq('user_id', context.userId)
    if (roleError) { console.error('admin role lookup failed', roleError); throw new Error('Could not verify agency access.') }
    const isStaff = (roles ?? []).some((r) => r.role === 'admin' || r.role === 'staff')
    if (!isStaff) throw new Error('Forbidden')

    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const entries = await Promise.all(
      data.paths.map(async (path) => {
        const { data: signed, error: signError } = await supabaseAdmin.storage
          .from('submissions')
          .createSignedUrl(path, 60 * 60)
        if (signError) { console.error('submission signing failed', signError); throw new Error('Could not load the application photos.') }
        return [path, signed?.signedUrl ?? null] as const
      }),
    )
    return Object.fromEntries(entries) as Record<string, string | null>
  })

const deleteModelSchema = z.object({ model_id: z.string().uuid() })

/** Admin-only: permanently delete a model profile, all their records and their login. */
export const adminDeleteModel = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => deleteModelSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { supabase } = context
    const { data: roles, error: roleError } = await supabase.from('user_roles').select('role').eq('user_id', context.userId)
    if (roleError) { console.error('admin role lookup failed', roleError); throw new Error('Could not verify agency access.') }
    const isStaff = (roles ?? []).some((r) => r.role === 'admin' || r.role === 'staff')
    if (!isStaff) return { ok: false as const, message: 'Forbidden.' }

    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')

    const { data: model, error: modelError } = await supabaseAdmin
      .from('models')
      .select('id, name, user_id, cover_image')
      .eq('id', data.model_id)
      .maybeSingle()
    if (modelError) { console.error('model lookup failed', modelError); return { ok: false as const, message: 'Could not check the model profile.' } }
    if (!model) return { ok: false as const, message: 'Model not found.' }

    if (model.user_id) {
      const { data: targetRoles, error: targetRoleError } = await supabaseAdmin
        .from('user_roles')
        .select('role')
        .eq('user_id', model.user_id)
      if (targetRoleError) { console.error('target role lookup failed', targetRoleError); return { ok: false as const, message: 'Could not check the linked account. No deletion was performed.' } }
      if ((targetRoles ?? []).some((r) => r.role === 'admin' || r.role === 'staff')) {
        return {
          ok: false as const,
          message: 'This model is linked to an admin account. Unlink the account first.',
        }
      }
    }

    // Remove stored gallery files (rows themselves cascade with the model).
    const { data: images, error: imagesError } = await supabaseAdmin
      .from('model_images')
      .select('url')
      .eq('model_id', model.id)
    if (imagesError) { console.error('gallery lookup failed', imagesError); return { ok: false as const, message: 'Could not check the gallery. No deletion was performed.' } }
    const storageOrigin = process.env['SUPABASE_URL'] ?? ''
    const paths = [...new Set([model.cover_image, ...(images ?? []).map((i) => i.url)].map((u) => storagePath(u, 'model-images', storageOrigin)).filter((p): p is string => p !== null))]
    if (paths.length > 0) {
      const { error: storageError } = await supabaseAdmin.storage.from('model-images').remove(paths)
      if (storageError) { console.error('model files deletion failed', storageError); return { ok: false as const, message: 'The model photos could not be removed. The profile was not deleted.' } }
    }

    const { error } = await supabaseAdmin.from('models').delete().eq('id', model.id)
    if (error) { console.error('model deletion failed', error); return { ok: false as const, message: 'Photos were removed, but the profile could not be deleted. Please retry.' } }

    if (model.user_id) {
      const { error: roleDeleteError } = await supabaseAdmin.from('user_roles').delete().eq('user_id', model.user_id)
      if (roleDeleteError) { console.error('model role deletion failed', roleDeleteError); return { ok: false as const, message: 'The profile was deleted, but linked account roles could not be removed.' } }
      const { error: requestDeleteError } = await supabaseAdmin.from('account_requests').delete().eq('user_id', model.user_id)
      if (requestDeleteError) { console.error('model request deletion failed', requestDeleteError); return { ok: false as const, message: 'The profile was deleted, but its registration could not be removed.' } }
      const { error: authDeleteError } = await supabaseAdmin.auth.admin.deleteUser(model.user_id)
      if (authDeleteError) { console.error('model auth deletion failed', authDeleteError); return { ok: false as const, message: 'The profile was deleted, but its login could not be removed.' } }
    }

    return { ok: true as const, message: `${model.name} was permanently deleted.` }
  })
