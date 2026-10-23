import { createFileRoute } from '@tanstack/react-router'

// Matches the old one-hour signed links: a photo stays reachable for at most an hour
// after its model is unpublished or archived, and is then rechecked.
const PHOTO_CACHE = 'public, max-age=3600, s-maxage=3600'

function edgeCache(): Cache | undefined {
  return (globalThis as { caches?: { default?: Cache } }).caches?.default
}

export const Route = createFileRoute('/api/public/model-photo')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const cache = edgeCache()
        const cached = await cache?.match(request).catch(() => undefined)
        if (cached) return cached

        const url = new URL(request.url)
        const { getModelPhoto } = await import('@/lib/model-photo.server')
        try {
          const photo = await getModelPhoto(url.searchParams.get('p') ?? '', Number(url.searchParams.get('w')))
          if (!photo) return new Response('Image not found', { status: 404, headers: { 'Cache-Control': 'no-store' } })
          const response = new Response(photo.body, { headers: {
            'Content-Type': photo.type,
            'Cache-Control': PHOTO_CACHE,
            'X-Content-Type-Options': 'nosniff',
          } })
          // Resizing is the expensive part, so keep the result at the edge for repeat visitors.
          await cache?.put(request, response.clone()).catch((error) => console.error('Model photo cache write failed', error))
          return response
        } catch (error) {
          console.error('Model photo failed', error)
          return new Response('Image unavailable', { status: 503, headers: { 'Cache-Control': 'no-store' } })
        }
      },
    },
  },
})
