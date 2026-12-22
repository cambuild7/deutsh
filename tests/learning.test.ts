import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lessons, vocabulary, levels } from '../lib/curriculum'
import {
  allocation,
  day,
  due,
  estimate,
  fresh,
  mastery,
  normal,
  recommend,
  review,
  skills,
  week,
} from '../lib/learning'
test('curriculum IDs, article, cloze and matching bilingual utterances', () => {
  assert.equal(lessons.length, 24)
  for (const lv of levels) assert.equal(lessons.filter((l) => l.level === lv).length, 6)
  for (const [id, v] of vocabulary.entries()) {
    assert.equal(v.id, id)
    assert.ok(v.en && v.example && v.context)
    if (!v.dialogue) {
      assert.match(v.de, /^(der|die|das) [A-ZÄÖÜ]/)
      assert.ok(v.gender)
    }
  }
  for (const l of lessons) {
    assert.equal(l.turns.length, 3)
    assert.equal(new Set(l.turns.map((t) => t.meaning)).size, 3)
    for (const t of l.turns) {
      assert.ok(t.target)
      assert.match(t.gap, /^[^{}]*\{[^{}]+\}[^{}]*$/)
      assert.ok(t.reply.includes(t.target))
    }
  }
  assert.deepEqual(
    lessons[1].turns.map((t) => t.target),
    ['einen', 'ein', 'eine'],
  )
  assert.deepEqual(
    lessons[10].turns.map((t) => t.target),
    ['der', 'den', 'dem'],
  )
  assert.equal(normal(' Wie heißt du? '), normal('Wie heisst du'))
})
test('FSRS failures return sooner and cards survive serialization', () => {
  const now = new Date(),
    fail = review(undefined, 1, now),
    easy = review(undefined, 4, now)
  assert.ok(fail.due > now && fail.due < easy.due)
  const p = fresh()
  p.cards[3] = JSON.parse(JSON.stringify(fail))
  assert.deepEqual(due(p, +fail.due - 1), [])
  assert.deepEqual(due(p, +fail.due), [3])
  assert.equal(review(p.cards[3], 3, fail.due).reps, 2)
})
test('completion alone never promotes, mixed retrieval unlocks next band', () => {
  const p = fresh()
  p.completed[day()] = [0, 1, 2, 3]
  assert.equal(mastery(p, 0), 0)
  assert.equal(estimate(p), 'A0')
  for (let i = 0; i < 6; i++)
    for (const skill of skills)
      for (let j = 0; j < 2; j++) p.events.push({ unit: i, day: day(), skill, ok: true })
  assert.equal(mastery(p, 0), 100)
  assert.equal(estimate(p), 'A1')
  assert.equal(recommend(p).level, 'A2')
})
test('budget is maintained through remediation and immersion', () => {
  const p = fresh()
  assert.deepEqual(allocation(p), [5, 5, 5, 15])
  p.events.push({ day: day(), skill: 'Grammar', ok: false, unit: 0 })
  assert.ok(allocation(p)[1] > 5)
  for (const minutes of [15, 30, 45, 60])
    for (const immersion of [true, false]) {
      const a = allocation({ ...p, minutes, immersion })
      assert.equal(
        a.reduce((a, b) => a + b),
        minutes,
      )
      assert.ok(a.every((x) => x > 0))
    }
  assert.equal(week('2026-01-01'), '2025-12-29')
})
import { backup, restore } from '../lib/storage'
test('encrypted backup round trip and wrong password rejection', async () => {
  const p = fresh()
  p.cards[0] = review(undefined, 3)
  p.cards[1000] = review(undefined, 1)
  const blob = await backup(p, 'secure test phrase')
  assert.deepEqual(await restore(blob, 'secure test phrase'), p)
  await assert.rejects(restore(blob, 'different phrase'))
})
