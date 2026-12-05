import { createServerFn } from '@tanstack/react-start'
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware'
import { z } from 'zod'

/** Sends the post-verification welcome once, on the model's first authenticated visit. */
export const sendWelcomeEmail = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('email, full_name, welcomed_at')
      .eq('id', userId)
      .maybeSingle()

    if (profileError) { console.error('welcome profile lookup failed', profileError); throw new Error('Could not read your welcome details.') }
    if (!profile?.email || profile.welcomed_at) return { sent: false }

    const { sendTemplateEmail } = await import('./email-templates/send-email')
    try {
      const delivery = await sendTemplateEmail('model-welcome', profile.email, {
        templateData: { full_name: profile.full_name ?? '' },
        idempotencyKey: `welcome-${userId}`,
      })
      if (!delivery.sent) throw new Error('Your email address cannot receive the welcome email.')
    } catch (error) {
      console.error('welcome email failed', error)
      throw new Error('Your welcome email could not be sent.')
    }
    const { error: welcomeUpdateError } = await supabase.from('profiles').update({ welcomed_at: new Date().toISOString() }).eq('id', userId)
    if (welcomeUpdateError) { console.error('welcome profile update failed', welcomeUpdateError); throw new Error('Welcome email sent, but its status could not be saved.') }
    return { sent: true }
  })

const dashboardUpdateSchema = z.object({
  model_id: z.string().uuid(),
  headline: z.string().min(2).max(300),
  detail: z.string().max(1000).optional(),
})

const applicationDecisionSchema = z.object({
  application_id: z.string().uuid(),
  decision: z.enum(['approved', 'rejected']),
  model_id: z.string().uuid().optional(),
  detail: z.string().max(1000).optional(),
})

/** Admin-only: email the applicant their decision and post it to their portal inbox. */
export const notifyApplicationDecision = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => applicationDecisionSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { data: roles, error: roleError } = await context.supabase.from('user_roles').select('role').eq('user_id', context.userId)
    if (roleError) { console.error('notification role check failed', roleError); throw new Error('Could not verify agency access.') }
    const isStaff = (roles ?? []).some((r) => r.role === 'admin' || r.role === 'staff')
    if (!isStaff) return { sent: false as const }

    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const { data: app, error: appReadError } = await supabaseAdmin
      .from('applications')
         .select('id, full_name, email, city, country')
      .eq('id', data.application_id)
      .maybeSingle()
    if (appReadError) { console.error('notification record lookup failed', appReadError); throw new Error('Could not read notification details.') }
    if (!app?.email) return { sent: false as const }

     const { sendTemplateEmail } = await import('./email-templates/send-email')
    const place = `${app.city ?? ''} ${app.country ?? ''}`
    const isGhana = /accra|ghana|kumasi|tema|takoradi|tamale|spintex/i.test(place)
    try {
      await sendTemplateEmail(
        data.decision === 'approved'
          ? isGhana
            ? 'application-approved-ghana'
            : 'application-approved'
          : 'application-rejected',
        app.email,
        {
          templateData: { full_name: app.full_name ?? '', detail: data.detail ?? '' },
          idempotencyKey: `application-${data.decision}-${app.id}`,
          replyTo: 'info@brewmodels.com',
        },
      )
    } catch (error) {
      console.error('application decision email failed', error)
      return { sent: false as const }
    }

    // Post the same decision to the model's portal inbox when a profile exists.
    if (data.model_id) {
      const body =
        data.decision === 'approved'
          ? 'Congratulations, your application to join Brew Model Management has been approved. Welcome to the board.'
          : 'Thank you for your application. After careful review, we are not able to offer you representation at this time. You are welcome to apply again in the future.'
      const { error: messageError } = await supabaseAdmin.from('messages').insert({
        model_id: data.model_id,
        sender_role: 'admin',
        sender_id: context.userId,
        sender_name: 'Brew Agency',
        body: data.detail ? `${body} ${data.detail}` : body,
      })
      if (messageError) { console.error('decision inbox insert failed', messageError); throw new Error('Decision email sent, but the portal message could not be saved.') }
    }

    return { sent: true as const }
  })

/** Admin-only: email a model when their dashboard is updated with new information. */
export const notifyModelDashboardUpdate = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => dashboardUpdateSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { data: roles, error: roleError } = await context.supabase.from('user_roles').select('role').eq('user_id', context.userId)
    if (roleError) { console.error('notification role check failed', roleError); throw new Error('Could not verify agency access.') }
    const isStaff = (roles ?? []).some((r) => r.role === 'admin' || r.role === 'staff')
    if (!isStaff) return { sent: false as const }

    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const { data: model, error: modelReadError } = await supabaseAdmin
      .from('models')
      .select('id, name, user_id')
      .eq('id', data.model_id)
      .maybeSingle()
    if (modelReadError) { console.error('notification record lookup failed', modelReadError); throw new Error('Could not read notification details.') }
    if (!model?.user_id) return { sent: false as const }

    const { data: profile, error: profileReadError } = await supabaseAdmin
      .from('profiles')
      .select('email, full_name')
      .eq('id', model.user_id)
      .maybeSingle()
    if (profileReadError) { console.error('notification record lookup failed', profileReadError); throw new Error('Could not read notification details.') }
    if (!profile?.email) return { sent: false as const }

    const { sendTemplateEmail } = await import('./email-templates/send-email')
    try {
      await sendTemplateEmail('dashboard-update', profile.email, {
        templateData: {
          full_name: profile.full_name ?? model.name,
          headline: data.headline,
          detail: data.detail ?? '',
        },
      })
    } catch (error) {
      console.error('dashboard update email failed', error)
      return { sent: false as const }
    }
    return { sent: true as const }
  })

/** Admin-only: email an approved scout their portal login link. */
export const notifyScoutApproved = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ scout_id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { data: roles, error: roleError } = await context.supabase.from('user_roles').select('role').eq('user_id', context.userId)
    if (roleError) { console.error('notification role check failed', roleError); throw new Error('Could not verify agency access.') }
    const isStaff = (roles ?? []).some((r) => r.role === 'admin' || r.role === 'staff')
    if (!isStaff) return { sent: false as const }
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const { data: s, error: sReadError } = await supabaseAdmin
      .from('scout_applications')
      .select('id, full_name, email, status')
      .eq('id', data.scout_id)
      .maybeSingle()
    if (sReadError) { console.error('notification record lookup failed', sReadError); throw new Error('Could not read notification details.') }
    if (!s?.email || s.status !== 'approved') return { sent: false as const }
    const { sendTemplateEmail } = await import('./email-templates/send-email')
    try {
      await sendTemplateEmail('scout-approved', s.email, {
        templateData: { full_name: s.full_name ?? '' },
        idempotencyKey: `scout-approved-${s.id}`,
      })
    } catch (error) {
      console.error('scout approval email failed', error)
      return { sent: false as const }
    }
    return { sent: true as const }
  })
