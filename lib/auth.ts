import owner from './owner.json'
import { createPublicKey, verify } from 'node:crypto'
import type { NextRequest } from 'next/server'
export const cookie = 'deutsch_tutor'
export const lifetime = 30 * 86400
const publicKey = createPublicKey({ key: owner, format: 'jwk' })
export function valid(token = '', now = Date.now(), seconds = lifetime) {
  const [t, s] = token.split('.')
  if (!s || !/^\d{13}$/.test(t) || Number(t) > now + 60000 || now - Number(t) >= seconds * 1000)
    return false
  try {
    return verify(null, Buffer.from('deutsch-session-v1:' + t), publicKey, Buffer.from(s, 'base64'))
  } catch {
    return false
  }
}
export function signed(req: NextRequest) {
  return valid(req.cookies.get(cookie)?.value)
}
export function safe(req: NextRequest) {
  const origin = req.headers.get('origin')
  return (
    origin &&
    URL.canParse(origin) &&
    new URL(origin).host === req.headers.get('host') &&
    req.headers.get('content-type')?.startsWith('application/json')
  )
}
const buckets = new Map<string, number[]>()
export function allow(key: string, limit: number, period = 60000) {
  const now = Date.now(),
    times = (buckets.get(key) ?? []).filter((t) => now - t < period)
  if (times.length >= limit) return false
  if (buckets.size > 1000) buckets.clear()
  buckets.set(key, [...times, now])
  return true
}
