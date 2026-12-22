import { get, set } from 'idb-keyval'
import { z } from 'zod'
import { fresh, skills, type Profile } from './learning'
import { lessons, vocabulary, phrases } from './curriculum'
const id = 'deutsch-v1'
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const unit = z
  .number()
  .int()
  .min(0)
  .max(lessons.length - 1)
const num = z.number().nonnegative()
const isCard = (n: number) =>
  Number.isInteger(n) && n >= 0 && (n < vocabulary.length || (n >= 1000 && n < 1000 + phrases.length))
const profile = z.object({
  version: z.literal(1),
  name: z.string().max(36),
  theme: z.enum(['light', 'system', 'dark']),
  rate: num.max(2),
  minutes: z.union([z.literal(15), z.literal(30), z.literal(45), z.literal(60)]),
  immersion: z.boolean(),
  auto: z.boolean(),
  topics: z.array(z.string()),
  starts: date,
  focus: unit.optional(),
  saved: z.array(num.int().refine(isCard)),
  cards: z.record(
    z.string().refine((n) => isCard(Number(n))),
    z.object({
      due: z.coerce.date(),
      last_review: z.coerce.date().optional(),
      reps: num,
      lapses: num,
      elapsed_days: num,
      scheduled_days: num,
      learning_steps: num,
      state: num.int().max(3),
      stability: num,
      difficulty: num,
    }),
  ),
  time: z.record(date, num),
  completed: z.record(date, z.array(num.max(3))),
  checks: z.record(date, num.max(100)),
  events: z.array(
    z.object({
      day: date,
      unit,
      skill: z.enum(skills),
      ok: z.boolean().nullable(),
      problem: z.string().optional(),
      fix: z.string().optional(),
      spoken: num.optional(),
      aiTokens: num.optional(),
      assessment: z.boolean().optional(),
    }),
  ),
})
export async function read(): Promise<Profile> {
  return (await get<Profile>(id)) ?? fresh()
}
export function save(p: Profile) {
  return set(id, p)
}
async function derive(pass: string, salt: Uint8Array<ArrayBuffer>) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, [
    'deriveKey',
  ])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt },
    key,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}
export async function backup(p: Profile, pass: string) {
  if (pass.length < 10) throw Error('Use at least 10 characters.')
  const salt = crypto.getRandomValues(new Uint8Array(16)),
    iv = crypto.getRandomValues(new Uint8Array(12))
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    await derive(pass, salt),
    new TextEncoder().encode(JSON.stringify(p)),
  )
  return new Blob([salt, iv, encrypted], { type: 'application/octet-stream' })
}
export async function restore(file: Blob, pass: string) {
  if (file.size > 16e6) throw Error('File too large.')
  const bytes = new Uint8Array(await file.arrayBuffer())
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: bytes.slice(16, 28) },
    await derive(pass, bytes.slice(0, 16)),
    bytes.slice(28),
  )
  return profile.parse(JSON.parse(new TextDecoder().decode(plain))) as Profile
}
