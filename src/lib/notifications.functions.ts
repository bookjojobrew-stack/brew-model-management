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
  instagram: z.string().max(120).optional(),
  experience: z.string().max(5000).optional(),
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

const ADMIN_EMAIL = 'brewmodelmanagement@gmail.com'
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
