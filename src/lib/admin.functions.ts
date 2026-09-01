import { createServerFn } from '@tanstack/react-start'
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware'
import { z } from 'zod'

const pathsSchema = z.object({ paths: z.array(z.string().max(400)).max(40) })

/** Admin-only: turn private submission storage paths into short-lived signed URLs. */
export const signSubmissionPaths = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => pathsSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { supabase } = context
    const { data: roles } = await supabase.from('user_roles').select('role')
    const isStaff = (roles ?? []).some((r) => r.role === 'admin' || r.role === 'staff')
    if (!isStaff) throw new Error('Forbidden')

    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const entries = await Promise.all(
      data.paths.map(async (path) => {
        const { data: signed } = await supabaseAdmin.storage
          .from('submissions')
          .createSignedUrl(path, 60 * 60)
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
    const { data: roles } = await supabase.from('user_roles').select('role')
    const isStaff = (roles ?? []).some((r) => r.role === 'admin' || r.role === 'staff')
    if (!isStaff) return { ok: false as const, message: 'Forbidden.' }

    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')

    const { data: model } = await supabaseAdmin
      .from('models')
      .select('id, name, user_id')
      .eq('id', data.model_id)
      .maybeSingle()
    if (!model) return { ok: false as const, message: 'Model not found.' }

    if (model.user_id) {
      const { data: targetRoles } = await supabaseAdmin
        .from('user_roles')
        .select('role')
        .eq('user_id', model.user_id)
      if ((targetRoles ?? []).some((r) => r.role === 'admin' || r.role === 'staff')) {
        return {
          ok: false as const,
          message: 'This model is linked to an admin account. Unlink the account first.',
        }
      }
    }

    // Remove stored gallery files (rows themselves cascade with the model).
    const { data: images } = await supabaseAdmin
      .from('model_images')
      .select('url')
      .eq('model_id', model.id)
    const paths = (images ?? [])
      .map((i) => i.url)
      .filter((u): u is string => !!u && !/^https?:\/\//i.test(u))
    if (paths.length > 0) {
      await supabaseAdmin.storage.from('model-images').remove(paths).catch(() => undefined)
    }

    const { error } = await supabaseAdmin.from('models').delete().eq('id', model.id)
    if (error) return { ok: false as const, message: error.message }

    if (model.user_id) {
      await supabaseAdmin.from('user_roles').delete().eq('user_id', model.user_id)
      await supabaseAdmin.from('account_requests').delete().eq('user_id', model.user_id)
      await supabaseAdmin.auth.admin.deleteUser(model.user_id).catch(() => undefined)
    }

    return { ok: true as const, message: `${model.name} was permanently deleted.` }
  })
