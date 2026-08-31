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
