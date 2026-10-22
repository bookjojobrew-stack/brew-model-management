import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { escapeHtml } from '@/lib/security-utils'

const decisionSchema = z.object({ token: z.string().uuid(), action: z.enum(['approve', 'reject']) })
function page(title: string, message: string, status: number, confirmation?: { token: string; action: string; name: string | null; email: string }) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><meta name="robots" content="noindex" /><title>${escapeHtml(title)}, Brew Model Management</title><style>body{margin:0;background:#fff;color:#000;font-family:Helvetica,Arial,sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:24px;box-sizing:border-box}.card{max-width:420px;text-align:center;overflow-wrap:anywhere}h1{font-weight:400;font-size:26px}p{font-size:15px;line-height:1.6;color:#333}a,button{display:inline-block;background:#000;color:#fff;text-decoration:none;font-size:11px;text-transform:uppercase;padding:14px 28px;border:0;cursor:pointer}</style></head><body><div class="card"><p>Brew Model Management</p><h1>${escapeHtml(title)}</h1><p>${escapeHtml(message)}</p>${confirmation ? `<p>${escapeHtml(confirmation.name)}<br />${escapeHtml(confirmation.email)}</p><form method="post"><input type="hidden" name="token" value="${escapeHtml(confirmation.token)}" /><input type="hidden" name="action" value="${escapeHtml(confirmation.action)}" /><button type="submit">Confirm ${escapeHtml(confirmation.action)}</button></form>` : '<a href="/admin">Open admin dashboard</a>'}</div></body></html>`
  return new Response(html, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'" } })
}
export const Route = createFileRoute('/api/public/account-decision')({
  server: { handlers: {
    GET: async ({ request }) => {
      const parsed = decisionSchema.safeParse(Object.fromEntries(new URL(request.url).searchParams))
      if (!parsed.success) return page('Invalid link', 'This approval link is not valid.', 400)
      const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
      const { data, error } = await supabaseAdmin.from('account_requests').select('full_name, email, status').eq('decision_token', parsed.data.token).maybeSingle()
      if (error) { console.error('approval confirmation lookup failed', error); return page('Please try again', 'The registration could not be checked.', 503) }
      if (!data || data.status !== 'pending') return page('Nothing to do', 'This registration was already decided or could not be found.', 400)
      return page('Confirm account decision', `Please confirm that you want to ${parsed.data.action} this registration.`, 200, { ...parsed.data, name: data.full_name, email: data.email })
    },
    POST: async ({ request }) => {
      const contentType = request.headers.get('content-type') ?? ''
      if (!contentType.startsWith('application/x-www-form-urlencoded')) return page('Invalid request', 'Use the confirmation button to submit this decision.', 400)
      const body = await request.text()
      if (body.length > 1024) return page('Invalid request', 'This decision is not valid.', 400)
      const parsed = decisionSchema.safeParse(Object.fromEntries(new URLSearchParams(body)))
      if (!parsed.success) return page('Invalid link', 'This approval link is not valid.', 400)
      const { decideAccountRequest } = await import('@/lib/accounts.server')
      const { siteUrl } = await import('@/lib/site-url.server')
      const result = await decideAccountRequest({ token: parsed.data.token, decision: parsed.data.action, baseUrl: siteUrl() })
      return page(result.status === 'approved' ? 'Account approved' : result.status === 'rejected' ? 'Registration rejected' : 'Nothing to do', result.message, result.ok ? 200 : 400)
    },
  } },
})
