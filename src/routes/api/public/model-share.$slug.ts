import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/api/public/model-share/$slug')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { getModelShareImage } = await import('@/lib/model-share.server')
        try {
          const image = await getModelShareImage(params.slug.slice(0, 120))
          if (!image) return new Response('Image not found', { status: 404, headers: { 'Cache-Control': 'no-store' } })
          return new Response(image, { headers: {
            'Content-Type': image.type || 'image/jpeg',
            // Recheck visibility on every request, including after archival or unpublishing.
            'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff',
          } })
        } catch (error) {
          console.error('Model share image failed', error)
          return new Response('Image unavailable', { status: 503, headers: { 'Cache-Control': 'no-store' } })
        }
      },
    },
  },
})