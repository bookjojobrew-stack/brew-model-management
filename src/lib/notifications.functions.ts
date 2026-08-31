import { createServerFn } from '@tanstack/react-start'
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
  city: z.string().max(120).optional(),
  height: z.string().max(60).optional(),
  bust: z.string().max(60).optional(),
  waist: z.string().max(60).optional(),
  hips: z.string().max(60).optional(),
  shoe: z.string().max(60).optional(),
  instagram: z.string().max(120).optional(),
  experience: z.string().max(5000).optional(),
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

export const notifyBookingEnquiry = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => bookingSchema.parse(data))
  .handler(async ({ data }) => {
    const { sendTemplateEmail } = await import('./email-templates/send-email')
    try {
      await sendTemplateEmail('booking-notification', 'brewmodelmanagement@gmail.com', {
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
      await sendTemplateEmail('contact-notification', 'brewmodelmanagement@gmail.com', {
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
    try {
      await sendTemplateEmail('application-notification', 'brewmodelmanagement@gmail.com', {
        templateData: data,
        replyTo: data.email,
      })
    } catch (error) {
      console.error('application notification failed', error)
      return { sent: false }
    }
    return { sent: true }
  })
