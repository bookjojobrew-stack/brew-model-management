import { describe, it, expect } from 'vitest'
import { applicationFormSchema, bookingSubmissionSchema, contactSubmissionSchema, scoutSubmissionSchema } from '../src/lib/submission-schemas'
import { escapeHtml, storagePath, isVerificationArrival, normalizeSocial, isMinor } from '../src/lib/security-utils'
const adult = { full_name: 'Test Applicant', email: 'test@example.com', city: 'Accra', age: '18' }
describe('application consent', () => {
 it('requires guardian details for a 14 year old', () => { expect(applicationFormSchema.safeParse({ ...adult, age: '14' }).success).toBe(false) })
 it('requires guardian details for a 17 year old', () => { expect(applicationFormSchema.safeParse({ ...adult, age: '17' }).success).toBe(false) })
 it('accepts an 18 year old without guardian details', () => { expect(applicationFormSchema.safeParse(adult).success).toBe(true) })
 it('accepts a minor with complete guardian consent', () => { expect(applicationFormSchema.safeParse({ ...adult, age: '17', guardian_full_name: 'Test Guardian', guardian_email: 'guardian@example.com', guardian_phone: '+2331234567', guardian_consent: true }).success).toBe(true) })
 it('requires the explicit consent checkbox', () => { expect(applicationFormSchema.safeParse({ ...adult, age: '17', guardian_full_name: 'Test Guardian', guardian_email: 'guardian@example.com', guardian_phone: '+2331234567', guardian_consent: false }).success).toBe(false) })
 it('uses date of birth even when the stated age is adult', () => { expect(applicationFormSchema.safeParse({ ...adult, date_of_birth: '2015-01-01' }).success).toBe(false) })
 it('handles the exact eighteenth birthday', () => { expect(isMinor(undefined, '2008-10-22', new Date('2026-10-22T09:48:00Z'))).toBe(false); expect(isMinor(undefined, '2008-10-23', new Date('2026-10-22T09:48:00Z'))).toBe(true) })
})
describe('input boundaries', () => {
 it('normalizes Instagram handles', () => { expect(normalizeSocial('@brewmodelmanagement','instagram')).toBe('https://instagram.com/brewmodelmanagement') })
 it('normalizes TikTok handles', () => { expect(normalizeSocial('@brewmodelmanagement','tiktok')).toBe('https://tiktok.com/@brewmodelmanagement') })
 it('rejects unrelated social URLs', () => { expect(() => normalizeSocial('https://evil.example/name','instagram')).toThrow() })
 it('normalizes scout Instagram', () => { expect(scoutSubmissionSchema.parse({full_name:'Test Scout',email:'s@example.com',instagram:'@scout',about:'Scouting'}).instagram).toBe('https://instagram.com/scout') })
 it('requires booking consent', () => { expect(bookingSubmissionSchema.safeParse({ contact_person:'Test Client', email:'c@example.com', description:'Campaign', consent:false }).success).toBe(false) })
 it('rejects invalid contact email', () => { expect(contactSubmissionSchema.safeParse({name:'Client',email:'invalid',category:'Other',message:'Hello agency'}).success).toBe(false) })
 it('escapes all HTML-sensitive values', () => { expect(escapeHtml('<script>"&\'</script>')).toBe('&lt;script&gt;&quot;&amp;&#39;&lt;/script&gt;') })
 it('extracts only same-project model storage paths', () => { expect(storagePath('https://project.supabase.co/storage/v1/object/sign/model-images/model/cover.jpg?token=test','model-images','https://project.supabase.co')).toBe('model/cover.jpg'); expect(storagePath('https://other.example/storage/v1/object/public/model-images/model/cover.jpg','model-images','https://project.supabase.co')).toBeNull(); expect(storagePath('../cover.jpg','model-images','https://project.supabase.co')).toBeNull() })
 it('does not treat an ordinary auth visit as verification', () => { expect(isVerificationArrival('','')).toBe(false) })
 it('recognizes verification link variants', () => { for (const q of ['?code=test','?type=signup','?type=magiclink','?type=invite']) expect(isVerificationArrival('',q)).toBe(true); expect(isVerificationArrival('#access_token=test','')).toBe(true) })
 it('does not treat recovery as signup verification', () => { expect(isVerificationArrival('#type=recovery','')).toBe(false) })
})
