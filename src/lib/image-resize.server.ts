import type { PhotonImage } from '@cf-wasm/photon/others'

// Supabase image transformations are not on this plan, so photos are resized here with Photon.

/** JPEG bytes that can be passed straight to a Response. */
export type JpegBytes = Uint8Array<ArrayBuffer>
type Photon = typeof import('@cf-wasm/photon/others')

let photonPromise: Promise<Photon> | undefined

/**
 * The package's default Workers entry imports its .wasm in a way the Nitro build
 * instantiates with no imports, which crashes on load. Importing it with `?module`
 * hands Photon a compiled WebAssembly.Module, the form Cloudflare Workers allow.
 * Vite's Node dev server cannot load `?module`, so dev uses the Node entry instead.
 */
function loadPhoton(): Promise<Photon> {
  photonPromise ??= (async () => {
    if (import.meta.env.DEV) return (await import('@cf-wasm/photon/node')) as unknown as Photon
    const [photon, wasm] = await Promise.all([
      import('@cf-wasm/photon/others'),
      import('@cf-wasm/photon/photon.wasm?module'),
    ])
    photon.initPhoton.sync({ module: wasm.default })
    return photon
  })()
  photonPromise.catch(() => { photonPromise = undefined })
  return photonPromise
}

function fitWithin({ resize, SamplingFilter }: Photon, source: PhotonImage, maxWidth: number, maxHeight: number): PhotonImage | null {
  const scale = Math.min(1, maxWidth / source.get_width(), maxHeight / source.get_height())
  if (scale === 1) return null
  const width = Math.max(1, Math.round(source.get_width() * scale))
  const height = Math.max(1, Math.round(source.get_height() * scale))
  return resize(source, width, height, SamplingFilter.Triangle)
}

/** Scale down (never up) to fit the box, keeping proportions, and re-encode as JPEG. */
export async function fitJpeg(bytes: Uint8Array, maxWidth: number, maxHeight: number, quality: number): Promise<JpegBytes> {
  const photon = await loadPhoton()
  const source = photon.PhotonImage.new_from_byteslice(bytes)
  try {
    const fitted = fitWithin(photon, source, maxWidth, maxHeight)
    if (!fitted) return source.get_bytes_jpeg(quality) as JpegBytes
    try { return fitted.get_bytes_jpeg(quality) as JpegBytes } finally { fitted.free() }
  } finally { source.free() }
}

/** Fit the photo inside an exact canvas, centred on a solid background, as JPEG. */
export async function letterboxJpeg(
  bytes: Uint8Array,
  width: number,
  height: number,
  quality: number,
  background: [number, number, number],
): Promise<JpegBytes> {
  const photon = await loadPhoton()
  const source = photon.PhotonImage.new_from_byteslice(bytes)
  const fitted = fitWithin(photon, source, width, height) ?? source
  const pixels = new Uint8Array(width * height * 4)
  for (let i = 0; i < pixels.length; i += 4) {
    pixels[i] = background[0]
    pixels[i + 1] = background[1]
    pixels[i + 2] = background[2]
    pixels[i + 3] = 255
  }
  const canvas = new photon.PhotonImage(pixels, width, height)
  try {
    const x = Math.floor((width - fitted.get_width()) / 2)
    const y = Math.floor((height - fitted.get_height()) / 2)
    photon.watermark(canvas, fitted, BigInt(x), BigInt(y))
    return canvas.get_bytes_jpeg(quality) as JpegBytes
  } finally {
    canvas.free()
    if (fitted !== source) fitted.free()
    source.free()
  }
}
