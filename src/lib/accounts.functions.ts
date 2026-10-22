import { createServerFn } from '@tanstack/react-start'
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware'
import { z } from 'zod'

const signupSchema = z.object({
  full_name: z.string().trim().min(2).max(200),
  email: z.string().trim().email().max(200),
  password: z.string().min(8).max(200),
})

const decisionSchema = z.object({
  id: z.string().uuid(),
  decision: z.enum(['approve', 'reject']),
})

/**
 * Public registration: creates an unconfirmed account, records it as pending,
 * and asks the agency to approve or reject before any verification email is sent.
 */
export const submitAccountRequest = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => signupSchema.parse(data))
  .handler(async ({ data }) => {
    const { siteUrl } = await import('./site-url.server')
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const email = data.email.trim().toLowerCase()

    const { data: existing, error: existingError } = await supabaseAdmin
      .from('account_requests')
      .select('id, status')
      .eq('email', email)
      .maybeSingle()

    if (existingError) { console.error('account lookup failed', existingError); return { ok: false as const, message: 'Registration could not be checked. Please try again.' } }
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
      console.error('account creation failed', createError)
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
      console.error('registration insert failed', insertError)
      if (created.user?.id) {
        const { error: cleanupError } = await supabaseAdmin.auth.admin.deleteUser(created.user.id)
        if (cleanupError) { console.error('account cleanup failed', cleanupError); return { ok: false as const, message: 'Registration failed and the unfinished login could not be removed. Please contact the agency.' } }
      }
      return { ok: false as const, message: 'Registration could not be saved. Please try again.' }
    }

    const base = siteUrl()
    const { sendTemplateEmail } = await import('./email-templates/send-email')
    try {
      const delivery = await sendTemplateEmail('registration-approval', 'info@brewmodels.com', {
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
      if (!delivery.sent) throw new Error('Agency inbox cannot receive the registration notification.')
    } catch (error) {
      console.error('approval request email failed', error)
      return { ok: true as const, message: 'Registration saved, but the agency notification could not be sent. Please contact info@brewmodels.com.' }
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
    const { data: roles, error: roleError } = await context.supabase.from('user_roles').select('role').eq('user_id', context.userId)
    if (roleError) { console.error('role lookup failed', roleError); throw new Error('Could not verify agency access.') }
    const isStaff = (roles ?? []).some((r) => r.role === 'admin' || r.role === 'staff')
    if (!isStaff) throw new Error('Forbidden')

    const { siteUrl } = await import('./site-url.server')
    const { decideAccountRequest } = await import('./accounts.server')
    return decideAccountRequest({
      id: data.id,
      decision: data.decision,
      baseUrl: siteUrl(),
      decidedBy: context.userId,
    })
  })

/** Marks an approved request as verified once the user confirms their email. */
export const markAccountVerified = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const { data: user, error: userError } = await supabaseAdmin.auth.admin.getUserById(context.userId)
    if (userError) { console.error('verification lookup failed', userError); throw new Error('Could not check account verification.') }
    if (!user?.user?.email_confirmed_at) return { verified: false }
    const { error: updateError } = await supabaseAdmin
      .from('account_requests')
      .update({ status: 'verified', verified_at: new Date().toISOString() })
      .eq('user_id', context.userId)
      .eq('status', 'approved')
    if (updateError) { console.error('verification update failed', updateError); throw new Error('Could not update account verification.') }
    return { verified: true }
  })

const deleteRequestSchema = z.object({ id: z.string().uuid() })

/** Admin/staff: permanently remove a registration request and its unapproved login. */
export const adminDeleteAccountRequest = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => deleteRequestSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { data: roles, error: roleError } = await context.supabase.from('user_roles').select('role').eq('user_id', context.userId)
    if (roleError) { console.error('role lookup failed', roleError); throw new Error('Could not verify agency access.') }
    const isStaff = (roles ?? []).some((r) => r.role === 'admin' || r.role === 'staff')
    if (!isStaff) return { ok: false as const, message: 'Forbidden.' }

    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const { data: request, error: requestError } = await supabaseAdmin
      .from('account_requests')
      .select('id, email, user_id, status')
      .eq('id', data.id)
      .maybeSingle()
    if (requestError) { console.error('registration lookup failed', requestError); return { ok: false as const, message: 'Could not check the registration. No deletion was performed.' } }
    if (!request) return { ok: false as const, message: 'Registration not found.' }

    if (request.user_id) {
      const { data: targetRoles, error: targetRoleError } = await supabaseAdmin
        .from('user_roles')
        .select('role')
        .eq('user_id', request.user_id)
      if (targetRoleError) { console.error('target role lookup failed', targetRoleError); return { ok: false as const, message: 'Could not check the linked account. No deletion was performed.' } }
      if ((targetRoles ?? []).some((r) => r.role === 'admin' || r.role === 'staff')) {
        return { ok: false as const, message: 'This registration belongs to a staff account.' }
      }
      const { data: linkedModel, error: linkedModelError } = await supabaseAdmin
        .from('models')
        .select('id')
        .eq('user_id', request.user_id)
        .maybeSingle()
      if (linkedModelError) { console.error('linked model lookup failed', linkedModelError); return { ok: false as const, message: 'Could not check the linked model. No deletion was performed.' } }
      if (linkedModel) {
        return {
          ok: false as const,
          message: 'This account is linked to a model profile. Delete the model profile instead.',
        }
      }
      const { error: deleteUserError } = await supabaseAdmin.auth.admin.deleteUser(request.user_id)
      if (deleteUserError) { console.error('account deletion failed', deleteUserError); return { ok: false as const, message: 'The login could not be removed. Please try again.' } }
    }

    const { error } = await supabaseAdmin.from('account_requests').delete().eq('id', request.id)
    if (error) { console.error('request deletion failed', error); return { ok: false as const, message: 'The registration could not be removed. Please try again.' } }
    return { ok: true as const, message: `${request.email} was removed.` }
  })
