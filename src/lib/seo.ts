import editorial from '@/assets/share-editorial.jpg.asset.json'
import application from '@/assets/share-application.jpg.asset.json'
import submit from '@/assets/share-submit.jpg.asset.json'
import logo from '@/assets/brew-logo.png.asset.json'

export const SITE_ORIGIN = 'https://www.brewmodels.com'
export const SHARE_IMAGES = {
  editorial: SITE_ORIGIN + editorial.url,
  application: SITE_ORIGIN + application.url,
  submit: SITE_ORIGIN + submit.url,
}
export const AGENCY_LOGO = SITE_ORIGIN + logo.url
export const AGENCY_SOCIALS = ['https://instagram.com/brewmodelmanagement', 'https://tiktok.com/@brewmodelmanagement']

/** Leaf-only image tags prevent parent metadata from overriding page previews. */
export function shareImageMeta(image = SHARE_IMAGES.editorial, alt = 'Brew Model Management editorial models') {
  return [
    { property: 'og:image', content: image },
    { name: 'twitter:image', content: image },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:alt', content: alt },
    { name: 'twitter:image:alt', content: alt },
  ]
}

export function modelShareImage(slug: string) {
  return `${SITE_ORIGIN}/api/public/model-share/${encodeURIComponent(slug)}`
}