import { supabaseAdmin } from '@/integrations/supabase/client.server'
import { sendTemplateEmail } from './email-templates/send-email'

export const SITE_FALLBACK_URL = 'https://brewmodels.com'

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
  const { decision, baseUrl } = opts
  let query = supabaseAdmin.from('account_requests').select('*').limit(1)
  if (opts.token) query = query.eq('decision_token', opts.token)
  else if (opts.id) query = query.eq('id', opts.id)
  else return { ok: false, status: 'not_found', message: 'No account request specified.' }

  const { data: request } = await query.maybeSingle()
  if (!request) {
    return { ok: false, status: 'not_found', message: 'This registration could not be found.' }
  }
  if (request.status !== 'pending') {
    return {
      ok: false,
      status: 'already_decided',
      message: `This registration was already ${request.status}.`,
    }
  }

  if (decision === 'reject') {
    await supabaseAdmin
      .from('account_requests')
      .update({
        status: 'rejected',
        decided_at: new Date().toISOString(),
        decided_by: opts.decidedBy ?? null,
      })
      .eq('id', request.id)

    if (request.user_id) {
      await supabaseAdmin.auth.admin.deleteUser(request.user_id).catch(() => undefined)
    }
    try {
      await sendTemplateEmail('account-rejected', request.email, {
        templateData: { full_name: request.full_name ?? '' },
        idempotencyKey: `rejected-${request.id}`,
      })
    } catch (error) {
      console.error('rejection email failed', error)
    }
    return { ok: true, status: 'rejected', message: `${request.email} was rejected and notified.` }
  }

  // Approve — mint a verification link that also confirms the email address.
  const { data: link, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
    type: 'magiclink',
    email: request.email,
    options: { redirectTo: `${baseUrl}/auth` },
  })

  if (linkError || !link?.properties?.action_link) {
    console.error('verification link failed', linkError)
    return {
      ok: false,
      status: 'error',
      message: 'Could not generate the verification link. Please try again.',
    }
  }

  await supabaseAdmin
    .from('account_requests')
    .update({
      status: 'approved',
      decided_at: new Date().toISOString(),
      decided_by: opts.decidedBy ?? null,
    })
    .eq('id', request.id)

  try {
    await sendTemplateEmail('account-approved', request.email, {
      templateData: {
        full_name: request.full_name ?? '',
        verify_url: link.properties.action_link,
      },
      idempotencyKey: `approved-${request.id}-${Date.now()}`,
    })
  } catch (error) {
    console.error('approval email failed', error)
    return {
      ok: false,
      status: 'error',
      message: 'Approved, but the verification email could not be sent.',
    }
  }

  return {
    ok: true,
    status: 'approved',
    message: `${request.email} was approved — a verification email is on its way.`,
  }
}
