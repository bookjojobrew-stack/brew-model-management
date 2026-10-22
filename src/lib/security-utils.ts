export function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char)
}

export function storagePath(value: string | null | undefined, bucket: string, origin: string): string | null {
  if (!value) return null
  let path = value
  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value)
      if (url.origin !== new URL(origin).origin) return null
      const match = url.pathname.match(/^\/storage\/v1\/(?:object|render\/image)\/(?:public|sign|authenticated)\/([^/]+)\/(.+)$/)
      if (!match || match[1] !== bucket || !match[2]) return null
      path = decodeURIComponent(match[2])
    } catch { return null }
  }
  return path && !path.startsWith('/') && !path.split('/').some((part) => part === '..' || part === '.') ? path : null
}

export function normalizeSocial(value: string, platform: 'instagram' | 'tiktok'): string {
  const input = value.trim()
  if (!input) return ''
  let handle = input.replace(/^@/, '')
  if (/^(https?:\/\/|www\.|instagram\.com\/|tiktok\.com\/)/i.test(input)) {
    const url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`)
    if (!['https:', 'http:'].includes(url.protocol) || ![`${platform}.com`, `www.${platform}.com`].includes(url.hostname.toLowerCase())) throw new Error(`Enter a valid ${platform} handle or link.`)
    handle = url.pathname.replace(/^\/@?/, '').replace(/\/$/, '')
  }
  if (!/^[a-zA-Z0-9._]{1,30}$/.test(handle)) throw new Error(`Enter a valid ${platform} handle or link.`)
  return `https://${platform}.com/${platform === 'tiktok' ? '@' : ''}${handle}`
}

export function isMinor(age: string | undefined, birth: string | undefined, today = new Date()): boolean {
  if (age && Number(age) < 18) return true
  if (!birth) return false
  const dob = new Date(`${birth}T00:00:00Z`)
  let years = today.getUTCFullYear() - dob.getUTCFullYear()
  if (today.getUTCMonth() < dob.getUTCMonth() || (today.getUTCMonth() === dob.getUTCMonth() && today.getUTCDate() < dob.getUTCDate())) years--
  return years < 18
}

export function isVerificationArrival(hash: string, query: string): boolean {
  const params = new URLSearchParams(`${hash.replace(/^#/, '')}&${query.replace(/^\?/, '')}`)
  return params.has('access_token') || params.has('code') || ['signup', 'magiclink', 'invite'].includes(params.get('type') ?? '')
}