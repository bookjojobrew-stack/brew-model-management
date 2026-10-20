import { createServerFn } from '@tanstack/react-start'
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware'
import { z } from 'zod'

const contactSchema = z.object({
  name: z.string().max(200),
  email: z.string().email().max(200),
  category: z.string().max(120),
  message: z.string().max(5000),
})

const applicationSchema = z.object({
  full_name: z.string().max(200),
  email: z.string().email().max(200),
  phone: z.string().max(60).optional(),
  age: z.string().max(10).optional(),
  city: z.string().max(120).optional(),
  height: z.string().max(60).optional(),
  bust: z.string().max(60).optional(),
  waist: z.string().max(60).optional(),
  hips: z.string().max(60).optional(),
  shoe: z.string().max(60).optional(),
  instagram: z.string().max(300).optional(),
  tiktok: z.string().max(300).optional(),
  experience: z.string().max(5000).optional(),
  about: z.string().max(5000).optional(),
  headshot_path: z.string().max(300).optional(),
  fullbody_path: z.string().max(300).optional(),
  headshot_original_path: z.string().max(300).optional(),
  fullbody_original_path: z.string().max(300).optional(),
})

const bookingSchema = z.object({
  contact_person: z.string().max(200),
  company: z.string().max(200).optional(),
  email: z.string().email().max(200),
  phone: z.string().max(60).optional(),
  project_type: z.string().max(120).optional(),
  budget_range: z.string().max(120).optional(),
  shoot_date: z.string().max(60).optional(),
  shoot_location: z.string().max(200).optional(),
  preferred_model: z.string().max(200).optional(),
  description: z.string().max(5000).optional(),
})

const registrationSchema = z.object({
  full_name: z.string().max(200).optional(),
  email: z.string().email().max(200),
})

const ADMIN_EMAIL = 'info@brewmodels.com'
const PHOTO_LINK_TTL = 60 * 60 * 24 * 7 // 7 days

export const notifyBookingEnquiry = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => bookingSchema.parse(data))
  .handler(async ({ data }) => {
    const { sendTemplateEmail } = await import('./email-templates/send-email')
    try {
      await sendTemplateEmail('booking-notification', ADMIN_EMAIL, {
        templateData: data,
        replyTo: data.email,
      })
    } catch (error) {
      console.error('booking notification failed', error)
      return { sent: false }
    }
    return { sent: true }
  })

export const notifyContactMessage = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => contactSchema.parse(data))
  .handler(async ({ data }) => {
    const { sendTemplateEmail } = await import('./email-templates/send-email')
    try {
      await sendTemplateEmail('contact-notification', ADMIN_EMAIL, {
        templateData: data,
        replyTo: data.email,
      })
    } catch (error) {
      console.error('contact notification failed', error)
      return { sent: false }
    }
    return { sent: true }
  })

export const notifyModelApplication = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => applicationSchema.parse(data))
  .handler(async ({ data }) => {
    const { sendTemplateEmail } = await import('./email-templates/send-email')
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')

    const sign = async (path?: string) => {
      if (!path) return undefined
      const { data: signed } = await supabaseAdmin.storage
        .from('submissions')
        .createSignedUrl(path, PHOTO_LINK_TTL)
      return signed?.signedUrl
    }

    const {
      headshot_path,
      fullbody_path,
      headshot_original_path,
      fullbody_original_path,
      ...rest
    } = data

    const [headshot_url, fullbody_url, headshot_original_url, fullbody_original_url] =
      await Promise.all([
        sign(headshot_path),
        sign(fullbody_path),
        sign(headshot_original_path),
        sign(fullbody_original_path),
      ])

    try {
      await sendTemplateEmail('application-notification', ADMIN_EMAIL, {
        templateData: {
          ...rest,
          headshot_url,
          fullbody_url,
          headshot_original_url,
          fullbody_original_url,
        },
        replyTo: data.email,
      })
    } catch (error) {
      console.error('application notification failed', error)
    }
    try {
      await sendTemplateEmail('application-received', data.email, {
        templateData: { full_name: data.full_name },
        idempotencyKey: `application-received-${data.email}-${headshot_path ?? Date.now()}`,
      })
    } catch (error) {
      console.error('application confirmation failed', error)
      return { sent: false }
    }
    return { sent: true }
  })

/** Admin notice that a new model account was registered (before verification). */
export const notifyModelRegistration = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => registrationSchema.parse(data))
  .handler(async ({ data }) => {
    const { sendTemplateEmail } = await import('./email-templates/send-email')
    try {
      await sendTemplateEmail('registration-notice', ADMIN_EMAIL, {
        templateData: {
          full_name: data.full_name,
          email: data.email,
          registered_at: new Date().toUTCString(),
        },
        idempotencyKey: `registration-${data.email.toLowerCase()}`,
      })
    } catch (error) {
      console.error('registration notice failed', error)
      return { sent: false }
    }
    return { sent: true }
  })

/** Sends the post-verification welcome once, on the model's first authenticated visit. */
export const sendWelcomeEmail = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context
    const { data: profile } = await supabase
      .from('profiles')
      .select('email, full_name, welcomed_at')
      .eq('id', userId)
      .maybeSingle()

    if (!profile?.email || profile.welcomed_at) return { sent: false }

    const { sendTemplateEmail } = await import('./email-templates/send-email')
    try {
      await sendTemplateEmail('model-welcome', profile.email, {
        templateData: { full_name: profile.full_name ?? '' },
        idempotencyKey: `welcome-${userId}`,
      })
    } catch (error) {
      console.error('welcome email failed', error)
      return { sent: false }
    }
    await supabase.from('profiles').update({ welcomed_at: new Date().toISOString() }).eq('id', userId)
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
    const { data: roles } = await context.supabase.from('user_roles').select('role')
    const isStaff = (roles ?? []).some((r) => r.role === 'admin' || r.role === 'staff')
    if (!isStaff) return { sent: false as const }

    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const { data: app } = await supabaseAdmin
      .from('applications')
      .select('id, full_name, email')
      .eq('id', data.application_id)
      .maybeSingle()
    if (!app?.email) return { sent: false as const }

    const { sendTemplateEmail } = await import('./email-templates/send-email')
    try {
      await sendTemplateEmail(
        data.decision === 'approved' ? 'application-approved' : 'application-rejected',
        app.email,
        {
          templateData: { full_name: app.full_name ?? '', detail: data.detail ?? '' },
          idempotencyKey: `application-${data.decision}-${app.id}`,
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
      await supabaseAdmin.from('messages').insert({
        model_id: data.model_id,
        sender_role: 'admin',
        sender_id: context.userId,
        sender_name: 'Brew Agency',
        body: data.detail ? `${body} ${data.detail}` : body,
      })
    }

    return { sent: true as const }
  })

/** Admin-only: email a model when their dashboard is updated with new information. */
export const notifyModelDashboardUpdate = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => dashboardUpdateSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { data: roles } = await context.supabase.from('user_roles').select('role')
    const isStaff = (roles ?? []).some((r) => r.role === 'admin' || r.role === 'staff')
    if (!isStaff) return { sent: false as const }

    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const { data: model } = await supabaseAdmin
      .from('models')
      .select('id, name, user_id')
      .eq('id', data.model_id)
      .maybeSingle()
    if (!model?.user_id) return { sent: false as const }

    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('email, full_name')
      .eq('id', model.user_id)
      .maybeSingle()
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
    const { data: roles } = await context.supabase.from('user_roles').select('role')
    const isStaff = (roles ?? []).some((r) => r.role === 'admin' || r.role === 'staff')
    if (!isStaff) return { sent: false as const }
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const { data: s } = await supabaseAdmin
      .from('scout_applications')
      .select('id, full_name, email, status')
      .eq('id', data.scout_id)
      .maybeSingle()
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
