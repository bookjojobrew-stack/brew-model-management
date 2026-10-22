import { supabaseAdmin } from '@/integrations/supabase/client.server'
import { siteUrl } from './site-url.server'
import { sendTemplateEmail } from './email-templates/send-email'

export const SITE_FALLBACK_URL = 'https://www.brewmodels.com'

export type Decision = 'approve' | 'reject'

export interface DecisionResult {
  ok: boolean
  status: 'approved' | 'rejected' | 'already_decided' | 'not_found' | 'error'
  message: string
}

/**
 * Approve or reject a pending account request.
 * Approving mints a verification link and emails it to the applicant.
 * Rejecting removes their auth account and sends a polite notice.
 */
export async function decideAccountRequest(opts: {
  token?: string
  id?: string
  decision: Decision
  baseUrl: string
  decidedBy?: string | null
}): Promise<DecisionResult> {
  const { decision } = opts
  const baseUrl = siteUrl()
  const now = new Date().toISOString()
  let claim = supabaseAdmin.from('account_requests').update({
    status: decision === 'approve' ? 'approved' : 'rejected',
    decided_at: now, decided_by: opts.decidedBy ?? null,
  }).eq('status', 'pending')
  if (opts.token) claim = claim.eq('decision_token', opts.token)
  else if (opts.id) claim = claim.eq('id', opts.id)
  else return { ok: false, status: 'not_found', message: 'No account request specified.' }
  const { data: request, error: claimError } = await claim.select('*').maybeSingle()
  if (claimError) { console.error('account decision claim failed', claimError); return { ok: false, status: 'error', message: 'Could not process this registration. Please try again.' } }
  if (!request) return { ok: false, status: 'already_decided', message: 'This registration was already decided or could not be found.' }
  const retry = async () => {
    const { error } = await supabaseAdmin.from('account_requests').update({ status: 'pending', decided_at: null, decided_by: null }).eq('id', request.id).eq('status', decision === 'approve' ? 'approved' : 'rejected').eq('decided_at', now)
    if (error) { console.error('account decision rollback failed', error); return false }
    return true
  }

  if (decision === 'reject') {
    if (request.user_id) {
      const { error } = await supabaseAdmin.auth.admin.deleteUser(request.user_id)
      if (error) { console.error('rejected account removal failed', error); await retry(); return { ok: false, status: 'error', message: 'Could not remove the unapproved login. Please try again.' } }
    }
    try {
      const delivery = await sendTemplateEmail('account-rejected', request.email, {
        templateData: { full_name: request.full_name ?? '' },
        idempotencyKey: `rejected-${request.id}`,
      })
      if (!delivery.sent) throw new Error('Recipient cannot receive this notice.')
    } catch (error) {
      console.error('rejection email failed', error)
      return { ok: false, status: 'error', message: 'Registration rejected, but the notice could not be sent.' }
    }
    return { ok: true, status: 'rejected', message: `${request.email} was rejected and notified.` }
  }

  // Approve, mint a verification link that also confirms the email address.
  const { data: link, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
    type: 'magiclink',
    email: request.email,
    options: { redirectTo: `${baseUrl}/auth` },
  })

  if (linkError || !link?.properties?.action_link) {
    console.error('verification link failed', linkError)
    const restored = await retry()
    return {
      ok: false,
      status: 'error',
      message: restored ? 'Could not generate the verification link. Please try again.' : 'Verification link failed and the request could not be reset. Please contact the agency administrator.',
    }
  }

  try {
    const delivery = await sendTemplateEmail('account-approved', request.email, {
      templateData: {
        full_name: request.full_name ?? '',
        verify_url: link.properties.action_link,
      },
      idempotencyKey: `approved-${request.id}`,
    })
    if (!delivery.sent) throw new Error('Recipient cannot receive the verification email.')
  } catch (error) {
    console.error('approval email failed', error)
    const restored = await retry()
    return {
      ok: false,
      status: 'error',
      message: restored ? 'The verification email could not be sent. Please retry approval.' : 'The verification email failed and the request could not be reset. Please contact the agency administrator.',
    }
  }

  return {
    ok: true,
    status: 'approved',
    message: `${request.email} was approved, a verification email is on its way.`,
  }
}
