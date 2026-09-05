import { createServerFn } from '@tanstack/react-start'
import { getRequestHeader } from '@tanstack/react-start/server'
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware'
import { z } from 'zod'

const signupSchema = z.object({
  full_name: z.string().min(2).max(200),
  email: z.string().email().max(200),
  password: z.string().min(8).max(200),
})

const decisionSchema = z.object({
  id: z.string().uuid(),
  decision: z.enum(['approve', 'reject']),
})

function originFromRequest() {
  const origin = getRequestHeader('origin') ?? getRequestHeader('referer')
  if (origin) {
    try {
      return new URL(origin).origin
    } catch {
      /* fall through */
    }
  }
  return 'https://brewmodels.com'
}

/**
 * Public registration: creates an unconfirmed account, records it as pending,
 * and asks the agency to approve or reject before any verification email is sent.
 */
export const submitAccountRequest = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => signupSchema.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const email = data.email.trim().toLowerCase()

    const { data: existing } = await supabaseAdmin
      .from('account_requests')
      .select('id, status')
      .eq('email', email)
      .maybeSingle()

    if (existing) {
      if (existing.status === 'pending') {
        return { ok: false as const, message: 'This email is already awaiting approval.' }
      }
      if (existing.status === 'rejected') {
        return { ok: false as const, message: 'This email cannot be registered.' }
      }
      return { ok: false as const, message: 'An account already exists for this email.' }
    }

    const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password: data.password,
      email_confirm: false,
      user_metadata: { full_name: data.full_name },
    })

    if (createError) {
      return {
        ok: false as const,
        message: createError.message.includes('already')
          ? 'An account already exists for this email.'
          : createError.message,
      }
    }

    const { data: request, error: insertError } = await supabaseAdmin
      .from('account_requests')
      .insert({ email, full_name: data.full_name, user_id: created.user?.id ?? null })
      .select('id, decision_token')
      .single()

    if (insertError || !request) {
      if (created.user?.id) {
        await supabaseAdmin.auth.admin.deleteUser(created.user.id).catch(() => undefined)
      }
      return { ok: false as const, message: 'Registration could not be saved. Please try again.' }
    }

    const base = originFromRequest()
    const { sendTemplateEmail } = await import('./email-templates/send-email')
    try {
      await sendTemplateEmail('registration-approval', 'brewmodelmanagement@gmail.com', {
        templateData: {
          full_name: data.full_name,
          email,
          registered_at: new Date().toUTCString(),
          approve_url: `${base}/api/public/account-decision?token=${request.decision_token}&action=approve`,
          reject_url: `${base}/api/public/account-decision?token=${request.decision_token}&action=reject`,
          admin_url: `${base}/admin`,
        },
        replyTo: email,
        idempotencyKey: `approval-${request.id}`,
      })
    } catch (error) {
      console.error('approval request email failed', error)
    }

    return {
      ok: true as const,
      message: 'Registration received. We will email you once it is approved.',
    }
  })

/** Admin/staff decision made from the dashboard. */
export const adminDecideAccountRequest = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => decisionSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { data: roles } = await context.supabase.from('user_roles').select('role')
    const isStaff = (roles ?? []).some((r) => r.role === 'admin' || r.role === 'staff')
    if (!isStaff) throw new Error('Forbidden')

    const { decideAccountRequest } = await import('./accounts.server')
    return decideAccountRequest({
      id: data.id,
      decision: data.decision,
      baseUrl: originFromRequest(),
      decidedBy: context.userId,
    })
  })

/** Marks an approved request as verified once the user confirms their email. */
export const markAccountVerified = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const { data: user } = await supabaseAdmin.auth.admin.getUserById(context.userId)
    if (!user?.user?.email_confirmed_at) return { verified: false }
    await supabaseAdmin
      .from('account_requests')
      .update({ status: 'verified', verified_at: new Date().toISOString() })
      .eq('user_id', context.userId)
      .eq('status', 'approved')
    return { verified: true }
  })

const deleteRequestSchema = z.object({ id: z.string().uuid() })

/** Admin/staff: permanently remove a registration request and its unapproved login. */
export const adminDeleteAccountRequest = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => deleteRequestSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { data: roles } = await context.supabase.from('user_roles').select('role')
    const isStaff = (roles ?? []).some((r) => r.role === 'admin' || r.role === 'staff')
    if (!isStaff) return { ok: false as const, message: 'Forbidden.' }

    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const { data: request } = await supabaseAdmin
      .from('account_requests')
      .select('id, email, user_id, status')
      .eq('id', data.id)
      .maybeSingle()
    if (!request) return { ok: false as const, message: 'Registration not found.' }

    if (request.user_id) {
      const { data: targetRoles } = await supabaseAdmin
        .from('user_roles')
        .select('role')
        .eq('user_id', request.user_id)
      if ((targetRoles ?? []).some((r) => r.role === 'admin' || r.role === 'staff')) {
        return { ok: false as const, message: 'This registration belongs to a staff account.' }
      }
      const { data: linkedModel } = await supabaseAdmin
        .from('models')
        .select('id')
        .eq('user_id', request.user_id)
        .maybeSingle()
      if (linkedModel) {
        return {
          ok: false as const,
          message: 'This account is linked to a model profile. Delete the model profile instead.',
        }
      }
      await supabaseAdmin.auth.admin.deleteUser(request.user_id).catch(() => undefined)
    }

    const { error } = await supabaseAdmin.from('account_requests').delete().eq('id', request.id)
    if (error) return { ok: false as const, message: error.message }
    return { ok: true as const, message: `${request.email} was removed.` }
  })
