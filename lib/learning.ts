import { fsrs, createEmptyCard, type Grade, type Card } from 'ts-fsrs'
import { lessons, levels, vocabulary, interests, phrases, type Lesson } from './curriculum'
export const skills = ['Review', 'Grammar', 'Listening', 'Conversation'] as const
export type Skill = (typeof skills)[number]
export type Entry = {
  day: string
  unit: number
  skill: Skill
  ok: boolean | null
  problem?: string
  fix?: string
  spoken?: number
  aiTokens?: number
  assessment?: boolean
}
export type Profile = {
  version: 1
  name: string
  minutes: number
  theme: 'light' | 'dark' | 'system'
  rate: number
  immersion: boolean
  auto: boolean
  topics: string[]
  saved: number[]
  cards: Record<number, Card>
  events: Entry[]
  time: Record<string, number>
  completed: Record<string, number[]>
  checks: Record<string, number>
  focus?: number
  starts: string
}
export function day(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}
export function shift(date: string, n: number) {
  const d = new Date(date + 'T12:00:00')
  d.setDate(d.getDate() + n)
  return day(d)
}
export function week(date: string) {
  return shift(date, -((new Date(date + 'T12:00:00').getDay() + 6) % 7))
}
export function fresh(): Profile {
  return {
    version: 1,
    name: '',
    minutes: 30,
    theme: 'light',
    rate: 0,
    immersion: false,
    auto: true,
    topics: [...interests],
    saved: [],
    cards: {},
    events: [],
    time: {},
    completed: {},
    checks: {},
    starts: day(),
  }
}
const engine = fsrs({ enable_fuzz: false, request_retention: 0.9 })
export function review(card: Card | undefined, grade: Grade, now = new Date()) {
  return engine.next(card ?? createEmptyCard(now), now, grade).card
}
export function due(p: Profile, now = Date.now()) {
  return Object.keys(p.cards)
    .map(Number)
    .filter((id) => +new Date(p.cards[id].due) <= now)
    .sort((a, b) => +new Date(p.cards[a].due) - +new Date(p.cards[b].due))
}
export function queue(p: Profile, l: Lesson) {
  const fresh = vocabulary.filter((v) => v.unit === l.id && !p.cards[v.id]).map((v) => v.id)
  return [
    ...new Set([...due(p), ...fresh, ...vocabulary.filter((v) => v.unit === l.id).map((v) => v.id)]),
  ]
}
export function accuracy(events: Entry[]) {
  const scored = events.filter((e) => e.ok !== null)
  return scored.length ? Math.round((100 * scored.filter((e) => e.ok).length) / scored.length) : null
}
export function mastery(p: Profile, id: number) {
  const e = p.events.filter((x) => x.unit === id && x.ok !== null)
  // Two successful recalls per skill, tempered by recent errors.
  return Math.floor(
    skills.reduce((sum, s) => {
      const recent = e.filter((x) => x.skill === s).slice(-4)
      return sum + Math.min(1, recent.length / 2) * (accuracy(recent) ?? 0)
    }, 0) / 4,
  )
}
export function estimate(p: Profile) {
  let label = 'A0'
  for (const lv of levels) {
    if (lessons.filter((l) => l.level === lv && mastery(p, l.id) >= 80).length < 5) break
    label = lv
  }
  return label
}
export function recommend(p: Profile) {
  if (p.focus !== undefined) return lessons[p.focus]
  const waiting = lessons.filter((l) => mastery(p, l.id) < 80)
  if (!waiting.length) return lessons[vocabulary[due(p)[0]]?.unit ?? 0]
  const band = waiting.filter((l) => l.level === waiting[0].level)
  const weight = (l: Lesson) =>
    (l.id === 0 ? 30 : 0) +
    (p.topics.includes(l.interest) ? 4 : 0) +
    p.events
      .filter((e) => e.unit === l.id)
      .slice(-8)
      .reduce((v, e) => v + (e.ok === false ? 2 : 0.1), 0)
  return band.sort((a, b) => weight(b) - weight(a))[0]
}
export function allocation(p: Profile) {
  const scale = p.minutes / 30
  const a = [Math.round(5 * scale), Math.round(5 * scale), Math.floor(5 * scale)]
  a.push(p.minutes - a.reduce((x, y) => x + y, 0))
  const weak = skills.map((s) => accuracy(p.events.filter((e) => e.skill === s).slice(-10)) ?? 100)
  const lowest = Math.min(...weak)
  if (lowest < 70 || due(p).length >= 8) {
    const i = lowest < 70 ? weak.indexOf(lowest) : 0
    const j = i === 3 ? 1 : 3
    const extra = Math.min(a[j] - 1, Math.ceil(2 * scale))
    a[i] += extra
    a[j] -= extra
  }
  if (p.immersion) {
    for (const i of [0, 1]) {
      const n = Math.floor(a[i] / 2)
      a[i] -= n
      a[3] += n
    }
  }
  return a
}
export function normal(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replaceAll('ä', 'ae')
    .replaceAll('ö', 'oe')
    .replaceAll('ü', 'ue')
    .replaceAll('ß', 'ss')
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}
export function mistakes(p: Profile) {
  const counts = new Map<
    string,
    { text: string; fix: string; skill: Skill; count: number; unit: number }
  >()
  for (const e of p.events)
    if (e.ok === false && e.problem && e.fix) {
      const key = [e.unit, e.skill, normal(e.fix)].join('|')
      counts.set(key, {
        text: e.problem,
        skill: e.skill,
        fix: e.fix,
        unit: e.unit,
        count: (counts.get(key)?.count ?? 0) + 1,
      })
    }
  return [...counts.values()].sort((a, b) => b.count - a.count)
}
export function phraseId(p: Profile, today: string) {
  const offset = Math.round((Date.parse(today) - Date.parse(p.starts)) / 86400000)
  return 1000 + (Math.abs(offset) % phrases.length)
}
