import { beforeEach, describe, expect, it, vi } from 'vitest'
const mocks = vi.hoisted(() => ({ from: vi.fn(), generateLink: vi.fn(), deleteUser: vi.fn(), send: vi.fn(), claimed: false, writes: [] as Record<string, unknown>[] }))
vi.mock('../src/integrations/supabase/client.server', () => ({ supabaseAdmin: { from: mocks.from, auth: { admin: { generateLink: mocks.generateLink, deleteUser: mocks.deleteUser } } } }))
vi.mock('../src/lib/email-templates/send-email', () => ({ sendTemplateEmail: mocks.send }))
import { decideAccountRequest } from '../src/lib/accounts.server'
const row = {id:'00000000-0000-4000-8000-000000000001',email:'test@example.com',full_name:'Test Applicant',user_id:null}
beforeEach(() => {
 mocks.claimed=false; mocks.writes=[]; mocks.send.mockReset(); mocks.from.mockReset(); mocks.generateLink.mockReset()
 mocks.send.mockResolvedValue({sent:true});mocks.generateLink.mockResolvedValue({data:{properties:{action_link:'https://auth.example/verify'}},error:null})
 mocks.from.mockImplementation(() => {
  let update:Record<string,unknown>={};const conditions:unknown[][]=[]
  const q:any={update:vi.fn((u)=>{update=u;mocks.writes.push(u);return q}),eq:vi.fn((...a)=>{conditions.push(a);return q}),select:vi.fn(()=>q),maybeSingle:vi.fn(async()=>{
   expect(conditions).toContainEqual(['status','pending']);expect(conditions).toContainEqual(['id',row.id]);
   if(mocks.claimed)return {data:null,error:null};mocks.claimed=true;return {data:row,error:null}
  }),then:(resolve:(r:unknown)=>unknown)=>resolve({data:null,error:null})};return q
 })
})
describe('account decisions',()=>{
 it('only one concurrent approval claims pending and sends email',async()=>{
  const results=await Promise.all([1,2].map(()=>decideAccountRequest({id:row.id,decision:'approve',baseUrl:'https://attacker.example'})))
  expect(results.filter(r=>r.ok)).toHaveLength(1);expect(mocks.send).toHaveBeenCalledTimes(1)
  expect(mocks.send.mock.calls[0]?.[2]?.idempotencyKey).toBe(`approved-${row.id}`)
  expect(mocks.generateLink.mock.calls[0]?.[0]?.options.redirectTo).toBe('https://www.brewmodels.com/auth')
 })
 it('restores pending when link generation fails',async()=>{
  mocks.generateLink.mockResolvedValue({data:null,error:{message:'test failure'}})
  expect((await decideAccountRequest({id:row.id,decision:'approve',baseUrl:'https://attacker.example'})).ok).toBe(false)
  expect(mocks.writes).toContainEqual({status:'pending',decided_at:null,decided_by:null});expect(mocks.send).not.toHaveBeenCalled()
 })
 it('restores pending when approval email fails',async()=>{
  mocks.send.mockRejectedValue(new Error('test delivery failure'))
  expect((await decideAccountRequest({id:row.id,decision:'approve',baseUrl:'https://attacker.example'})).ok).toBe(false)
  expect(mocks.writes).toContainEqual({status:'pending',decided_at:null,decided_by:null})
 })
 it('restores pending when approval recipient is suppressed',async()=>{
  mocks.send.mockResolvedValue({sent:false,reason:'recipient_suppressed'})
  expect((await decideAccountRequest({id:row.id,decision:'approve',baseUrl:'https://attacker.example'})).ok).toBe(false)
  expect(mocks.writes).toContainEqual({status:'pending',decided_at:null,decided_by:null})
 })
})
