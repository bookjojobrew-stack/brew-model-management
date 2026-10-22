import { beforeEach, describe, expect, it, vi } from 'vitest'
const mocks = vi.hoisted(() => ({ rpc: vi.fn(), request: new Request('http://localhost:8080') }))
vi.mock('@tanstack/react-start/server', () => ({ getRequest: () => mocks.request }))
vi.mock('../src/integrations/supabase/client.server', () => ({ supabaseAdmin: { rpc: mocks.rpc } }))
import { claimSubmissionLimit } from '../src/lib/submission-rate-limit.server'
beforeEach(() => { mocks.rpc.mockReset(); mocks.request = new Request('http://localhost:8080'); mocks.rpc.mockResolvedValue({ data: true, error: null }) })
describe('submission rate limits', () => {
  it('uses the shared database claim and normalizes email keys', async () => {
    await claimSubmissionLimit(' APPLICANT@example.com ')
    const first = mocks.rpc.mock.calls[0]?.[1]
    await claimSubmissionLimit('applicant@example.com')
    expect(mocks.rpc.mock.calls[1]?.[1]).toEqual(first)
    expect(mocks.rpc.mock.calls[0]?.[0]).toBe('claim_public_submission')
    expect(first._email_hash).toHaveLength(64)
  })
  it('rejects a refused database claim', async () => {
    mocks.rpc.mockResolvedValue({ data: false, error: null })
    expect(await claimSubmissionLimit('applicant@example.com')).toBe(false)
  })
  it('does not use an attacker forwarded IP on a hosted request', async () => {
    mocks.request = new Request('https://www.brewmodels.com', { headers: { 'x-forwarded-for': '1.2.3.4' } })
    await expect(claimSubmissionLimit('applicant@example.com')).rejects.toThrow('could not be checked')
    expect(mocks.rpc).not.toHaveBeenCalled()
  })
  it('fails closed when the database check fails', async () => {
    mocks.rpc.mockResolvedValue({ data: null, error: { message: 'offline' } })
    await expect(claimSubmissionLimit('applicant@example.com')).rejects.toThrow('could not be checked')
  })
})