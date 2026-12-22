import { test } from 'node:test'
import assert from 'node:assert/strict'
import { valid, allow } from '../lib/auth'
import { guided, requestSchema, replySchema } from '../lib/tutor'
import { lessons } from '../lib/curriculum'
test('invalid session rejected, requests limited', () => {
  assert.equal(valid(), false)
  assert.equal(valid(Date.now() + '.abc'), false)
  assert.ok(allow('test', 1))
  assert.ok(!allow('test', 1))
})
test('guided tutor corrects conservatively, translates and accepts variants', () => {
  const l = lessons[0]
  assert.equal(guided(l, 1, 'Ich kommen aus England.').correction, 'Ich komme aus England.')
  assert.equal(guided(l, 0, 'Ich bin Sam.').assessment, 'clear')
  assert.equal(guided(l, 1, 'Translate').de, l.turns[1].ask)
  assert.equal(guided(l, 2, 'Ja').assessment, 'unrated')
  for (const u of lessons)
    for (const [i, t] of u.turns.entries())
      assert.equal(replySchema.parse(guided(u, i, t.reply)).assessment, 'clear')
  assert.equal(requestSchema.safeParse({ unit: -1, history: [] }).success, false)
})
