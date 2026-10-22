import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

const ALLOWED_EXT = ['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif'] as const

const requestSchema = z.object({
  files: z
    .array(
      z.object({
        label: z.enum(['headshot', 'fullbody']),
        variant: z.enum(['original', 'web']),
        ext: z.enum(ALLOWED_EXT),
      }),
    )
    .min(1)
    .max(4),
})

export type SignedUpload = {
  key: string
  path: string
  token: string
}

/**
 * Issues short-lived signed upload URLs for public applicant photos.
 * The storage folder is generated server-side so no caller can target
 * another submitter's folder.
 */
export const createSubmissionUploadUrls = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => requestSchema.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    const { tokenHash } = await import('./upload-batches.server')
    const folder = crypto.randomUUID()
    const uploadToken = crypto.randomUUID()
    const stamp = Date.now()

    const uploads: SignedUpload[] = []
    try {
    for (const file of data.files) {
      const path = `${folder}/${file.label}-${stamp}-${file.variant}.${file.ext}`
      const { data: signed, error } = await supabaseAdmin.storage
        .from('submissions')
        .createSignedUploadUrl(path)
      if (error || !signed) { console.error('signed upload creation failed', error); throw new Error('Could not prepare photo upload.') }
      uploads.push({ key: `${file.label}:${file.variant}`, path, token: signed.token })
    }
    const { data: batch, error: batchError } = await supabaseAdmin.from('submission_upload_batches').insert({ folder, token_hash: await tokenHash(uploadToken), paths: uploads.map((u) => u.path), expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString() }).select('id').single()
    if (batchError || !batch) { console.error('upload batch creation failed', batchError); throw new Error('Could not prepare photo upload.') }
    return { uploads, upload_batch_id: batch.id, upload_token: uploadToken }
    } catch (error) {
      const { removeUploads } = await import('./upload-batches.server')
      await removeUploads(uploads.map((u) => u.path))
      throw error
    }
  })

export const discardSubmissionUploads = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => z.object({ upload_batch_id: z.string().uuid(), upload_token: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    const { claimUploadBatch, removeUploads } = await import('./upload-batches.server')
    const batch = await claimUploadBatch(data.upload_batch_id, data.upload_token, false)
    if (batch) await removeUploads(batch.paths)
    return { ok: true }
  })
