/** Fixed trusted origin for emails and authentication redirects. */
export function siteUrl() {
  const configured = process.env['SITE_URL'] || 'https://www.brewmodels.com'
  const url = new URL(configured)
  if (url.protocol !== 'https:') throw new Error('SITE_URL must use HTTPS')
  return url.origin
}