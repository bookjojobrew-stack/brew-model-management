import { getRequest } from '@tanstack/react-start/server'
import { supabaseAdmin } from '@/integrations/supabase/client.server'

export const SUBMISSION_LIMIT_MESSAGE = 'You have reached the submission limit. Please wait one hour before trying again.'

export async function claimSubmissionLimit(email: string): Promise<boolean> {
  const request = getRequest()
  const url = new URL(request.url)
  // Cloudflare supplies this edge header. Never accept client form IPs or X-Forwarded-For.
  // Local development lacks the edge header, so it shares one conservative local key.
  const ip = url.hostname === 'localhost' || url.hostname === '127.0.0.1'
    ? 'local-preview'
    : request.headers.get('cf-connecting-ip')
  if (!ip || ip.length > 64 || !/^[a-f0-9:.]+$/i.test(ip) && ip !== 'local-preview') {
    console.error('Trusted submission IP unavailable')
    throw new Error('Your submission could not be checked. Please try again shortly.')
  }
  const hash = async (value: string) => {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
  }
  const [emailHash, ipHash] = await Promise.all([hash(email.trim().toLowerCase()), hash(ip.toLowerCase())])
  const { data, error } = await supabaseAdmin.rpc('claim_public_submission', { _email_hash: emailHash, _ip_hash: ipHash })
  if (error) {
    console.error('Submission limit check failed', error)
    throw new Error('Your submission could not be checked. Please try again shortly.')
  }
  return data === true
}