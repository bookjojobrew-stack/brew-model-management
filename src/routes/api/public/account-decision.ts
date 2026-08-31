import { createFileRoute } from '@tanstack/react-router'

function page(title: string, message: string, status: number) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex" />
<title>${title} — Brew Model Management</title>
<style>
  body{margin:0;background:#fff;color:#000;font-family:Helvetica,Arial,sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:24px}
  .card{max-width:420px;text-align:center}
  p.eyebrow{font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#8a8a8a;margin:0 0 12px}
  h1{font-weight:400;font-size:26px;margin:0 0 16px}
  p.msg{font-size:15px;line-height:1.6;color:#333;margin:0 0 28px}
  a{display:inline-block;background:#000;color:#fff;text-decoration:none;font-size:11px;letter-spacing:.2em;text-transform:uppercase;padding:14px 28px}
</style></head><body><div class="card">
<p class="eyebrow">Brew Model Management</p><h1>${title}</h1><p class="msg">${message}</p>
<a href="/admin">Open admin dashboard</a></div></body></html>`
  return new Response(html, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  })
}

export const Route = createFileRoute('/api/public/account-decision')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url)
        const token = url.searchParams.get('token') ?? ''
        const action = url.searchParams.get('action') ?? ''

        if (!/^[0-9a-f-]{36}$/i.test(token) || (action !== 'approve' && action !== 'reject')) {
          return page('Invalid link', 'This approval link is not valid.', 400)
        }

        const { decideAccountRequest } = await import('@/lib/accounts.server')
        const result = await decideAccountRequest({
          token,
          decision: action,
          baseUrl: url.origin,
        })

        return page(
          result.status === 'approved'
            ? 'Account approved'
            : result.status === 'rejected'
              ? 'Registration rejected'
              : 'Nothing to do',
          result.message,
          result.ok ? 200 : 400,
        )
      },
    },
  },
})
