import { z } from 'zod'
import { isMinor, normalizeSocial } from './security-utils'
const text = (max = 200) => z.string().trim().max(max).optional().default('')
const email = z.string().trim().email().max(200).transform((s) => s.toLowerCase())
const social = (platform: 'instagram' | 'tiktok') => text(300).transform((s, ctx) => { try { return normalizeSocial(s, platform) } catch { ctx.addIssue({ code: z.ZodIssueCode.custom, message: `Enter a valid ${platform} handle or link.` }); return z.NEVER } })
const date = text(10).refine((s) => !s || (/^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s), 'Enter a valid date.')
const link = text(1000).refine((s) => !s || /^https?:\/\//i.test(s), 'Enter a full http or https link.')
export const applicationFieldsSchema = z.object({
  full_name: z.string().trim().min(2).max(200), email, phone: text(60), city: z.string().trim().min(1).max(120), country: text(120), gender: text(60),
  age: z.string().regex(/^\d{1,2}$/).refine((s) => Number(s) >= 14 && Number(s) <= 80, 'Age must be between 14 and 80.'),
  date_of_birth: date.refine((s) => !s || new Date(s) <= new Date(), 'Date of birth cannot be in the future.'),
  height: text(60), bust: text(60), waist: text(60), hips: text(60), shoe: text(60), hair: text(60), eyes: text(60), instagram: social('instagram'), tiktok: social('tiktok'),
  profile_url: link, languages: text(300), prior_agency: text(300), availability: text(300), motivation: text(2000), experience: text(4000),
  guardian_full_name: text(200), guardian_email: text(200), guardian_phone: text(60), guardian_consent: z.boolean().default(false),
})
function guardianCheck(data: z.infer<typeof applicationFieldsSchema>, ctx: z.RefinementCtx) {
  if (!isMinor(data.age, data.date_of_birth)) return
  if (data.guardian_full_name.length < 2 || !z.string().email().safeParse(data.guardian_email).success || data.guardian_phone.length < 5 || !data.guardian_consent) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['guardian_consent'], message: 'Parent or guardian details and consent are required for applicants under 18.' })
}
export const applicationFormSchema = applicationFieldsSchema.superRefine(guardianCheck)
export const applicationSubmissionSchema = applicationFieldsSchema.extend({ upload_batch_id: z.string().uuid(), upload_token: z.string().uuid(), headshot_url: z.string().min(1).max(300), fullbody_url: z.string().min(1).max(300), headshot_original_url: z.string().min(1).max(300), fullbody_original_url: z.string().min(1).max(300) }).superRefine(guardianCheck)
export const bookingSubmissionSchema = z.object({ contact_person: z.string().trim().min(2).max(200), company: text(), email, phone: text(60), project_type: text(120), budget_range: text(120), shoot_date: date, shoot_location: text(), preferred_model: text(), description: z.string().trim().min(1).max(5000), consent: z.literal(true) })
export const contactSubmissionSchema = z.object({ name: z.string().trim().min(2).max(120), email, category: z.enum(['General enquiry','Model booking','Model application','Partnership','Media','Other']), message: z.string().trim().min(5).max(5000) })
export const scoutSubmissionSchema = z.object({ full_name: z.string().trim().min(2).max(200), email, phone: text(60), city: text(120), country: text(120), instagram: social('instagram'), experience: text(4000), about: z.string().trim().min(1).max(4000) })
