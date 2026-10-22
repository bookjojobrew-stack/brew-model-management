import { createServerFn } from '@tanstack/react-start'
import { applicationSubmissionSchema, bookingSubmissionSchema, contactSubmissionSchema, scoutSubmissionSchema } from './submission-schemas'

export const submitModelApplication = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => data)
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const { claimUploadBatch, removeUploads } = await import('./upload-batches.server')
    const { z } = await import('zod')
    const capability = z.object({ upload_batch_id: z.string().uuid(), upload_token: z.string().uuid() }).safeParse(data)
    if (!capability.success) return { ok: false, message: 'Please upload both photos again.' }
    const batch = await claimUploadBatch(capability.data.upload_batch_id, capability.data.upload_token)
    if (!batch) return { ok: false, message: 'Your photo upload has expired or was already submitted. Please upload both photos again.' }
    const parsed = applicationSubmissionSchema.safeParse(data)
    if (!parsed.success) { await removeUploads(batch.paths); return { ok: false, message: parsed.error.issues[0]?.message ?? 'Please check your application.' } }
    const { upload_batch_id: _id, upload_token: _token, ...payload } = parsed.data
    const supplied = [payload.headshot_url, payload.fullbody_url, payload.headshot_original_url, payload.fullbody_original_url]
    if (!supplied.every((p) => batch.paths.includes(p)) || !payload.headshot_original_url.includes('/headshot-') || !payload.fullbody_original_url.includes('/fullbody-') || !payload.headshot_url.includes('/headshot-') || !payload.fullbody_url.includes('/fullbody-')) {
      await removeUploads(batch.paths)
      return { ok: false, message: 'The uploaded photos do not match this application. Please upload both photos again.' }
    }
    const { claimSubmissionLimit, SUBMISSION_LIMIT_MESSAGE } = await import('./submission-rate-limit.server')
    try {
      if (!await claimSubmissionLimit(payload.email)) { await removeUploads(batch.paths); return { ok: false, message: SUBMISSION_LIMIT_MESSAGE } }
    } catch (error) { await removeUploads(batch.paths); throw error }
    const { data: row, error } = await supabaseAdmin.from('applications').insert({ ...payload, date_of_birth: payload.date_of_birth || null, user_id: null }).select('*').single()
    if (error || !row) { console.error('application insert failed', error); await removeUploads(batch.paths); return { ok: false, message: 'Application could not be sent. Please try again.' } }
    const unused = batch.paths.filter((p) => !supplied.includes(p))
    if (unused.length) await removeUploads(unused)
    const { sendTemplateEmail } = await import('./email-templates/send-email')
    const sendChecked: typeof sendTemplateEmail = async (...args) => { const result = await sendTemplateEmail(...args); if (!result.sent) throw new Error('The recipient cannot receive this email.'); return result }
    try {
      const sign = async (path: string | null) => {
        if (!path) return undefined
        const { data: signed, error: signError } = await supabaseAdmin.storage.from('submissions').createSignedUrl(path, 60 * 60 * 24 * 7)
        if (signError || !signed) { console.error('application photo signing failed', signError); throw new Error('Photo links could not be prepared.') }
        return signed.signedUrl
      }
      const [headshot_url, fullbody_url, headshot_original_url, fullbody_original_url] = await Promise.all([sign(row.headshot_url), sign(row.fullbody_url), sign(row.headshot_original_url), sign(row.fullbody_original_url)])
      await sendChecked('application-notification', 'info@brewmodels.com', { templateData: { ...row, about: row.motivation, headshot_url, fullbody_url, headshot_original_url, fullbody_original_url }, replyTo: row.email, idempotencyKey: `application-admin-${row.id}` })
      await sendChecked('application-received', row.email, { templateData: { full_name: row.full_name }, idempotencyKey: `application-received-${row.id}` })
      return { ok: true, message: 'Application received, our scouting team reviews every submission.' }
    } catch (error) { console.error('application email failed', error); return { ok: true, message: 'Your application was saved, but the confirmation email could not be sent.' } }
  })

export const submitBookingEnquiry = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => bookingSubmissionSchema.parse(data))
  .handler(async ({ data }) => {
    const { claimSubmissionLimit, SUBMISSION_LIMIT_MESSAGE } = await import('./submission-rate-limit.server')
    if (!await claimSubmissionLimit(data.email)) return { ok: false, message: SUBMISSION_LIMIT_MESSAGE }
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const { data: row, error } = await supabaseAdmin.from('bookings').insert({ ...data, shoot_date: data.shoot_date || null, reference: `BREW-${crypto.randomUUID().slice(0,8).toUpperCase()}` }).select('*').single()
    if (error || !row) { console.error('booking insert failed', error); return { ok: false, message: 'Enquiry could not be sent. Please try again.' } }
    const { sendTemplateEmail } = await import('./email-templates/send-email')
    const sendChecked: typeof sendTemplateEmail = async (...args) => { const result = await sendTemplateEmail(...args); if (!result.sent) throw new Error('The recipient cannot receive this email.'); return result }
    try { await sendChecked('booking-notification', 'info@brewmodels.com', { templateData: row, replyTo: row.email, idempotencyKey: `booking-${row.id}` }) }
    catch (error) { console.error('booking email failed', error); return { ok: true, message: 'Your enquiry was saved, but the agency email could not be sent.' } }
    return { ok: true, message: 'Enquiry received, our bookings team will respond shortly.' }
  })

export const submitContactMessage = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => contactSubmissionSchema.parse(data))
  .handler(async ({ data }) => {
    const { claimSubmissionLimit, SUBMISSION_LIMIT_MESSAGE } = await import('./submission-rate-limit.server')
    if (!await claimSubmissionLimit(data.email)) return { ok: false, message: SUBMISSION_LIMIT_MESSAGE }
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const { data: row, error } = await supabaseAdmin.from('contact_messages').insert(data).select('*').single()
    if (error || !row) { console.error('contact insert failed', error); return { ok: false, message: 'Message could not be sent. Please try again.' } }
    const { sendTemplateEmail } = await import('./email-templates/send-email')
    const sendChecked: typeof sendTemplateEmail = async (...args) => { const result = await sendTemplateEmail(...args); if (!result.sent) throw new Error('The recipient cannot receive this email.'); return result }
    try { await sendChecked('contact-notification', 'info@brewmodels.com', { templateData: row, replyTo: row.email, idempotencyKey: `contact-${row.id}` }) }
    catch (error) { console.error('contact email failed', error); return { ok: true, message: 'Your message was saved, but the agency email could not be sent.' } }
    return { ok: true, message: "Thank you, we'll be in touch shortly." }
  })

export const submitScoutApplication = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => scoutSubmissionSchema.parse(data))
  .handler(async ({ data }) => {
    const { claimSubmissionLimit, SUBMISSION_LIMIT_MESSAGE } = await import('./submission-rate-limit.server')
    if (!await claimSubmissionLimit(data.email)) return { ok: false, message: SUBMISSION_LIMIT_MESSAGE }
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const { data: row, error } = await supabaseAdmin.from('scout_applications').insert({ ...data, user_id: null }).select('*').single()
    if (error || !row) { console.error('scout insert failed', error); return { ok: false, message: 'Application could not be sent. Please try again.' } }
    const { sendTemplateEmail } = await import('./email-templates/send-email')
    const sendChecked: typeof sendTemplateEmail = async (...args) => { const result = await sendTemplateEmail(...args); if (!result.sent) throw new Error('The recipient cannot receive this email.'); return result }
    try { await sendChecked('contact-notification', 'info@brewmodels.com', { templateData: { name: row.full_name, email: row.email, category: 'Scout application', message: `City: ${row.city || ''}\nCountry: ${row.country || ''}\nPhone: ${row.phone || ''}\nInstagram: ${row.instagram || ''}\nExperience: ${row.experience || ''}\nAbout: ${row.about || ''}` }, replyTo: row.email, idempotencyKey: `scout-application-${row.id}` }) }
    catch (error) { console.error('scout email failed', error); return { ok: true, message: 'Your scout application was saved, but the agency email could not be sent.' } }
    return { ok: true, message: 'Thank you. Your scout application has been received and our team will review it shortly.' }
  })
