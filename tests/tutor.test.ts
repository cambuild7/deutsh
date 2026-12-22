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
import { validateReply } from '../lib/tutor'
test('provider replies require both languages and keep concrete feedback', () => {
  const data = {
    unit: 0,
    history: [{ role: 'user' as const, content: 'Ich kommen aus Australien.' }],
    focus: [],
    immersion: false,
  }
  const r = validateReply({ de: 'Welche Stadt?', en: 'Which city?', alternative: null }, data)
  assert.equal(r.correction, 'Ich komme aus Australien.')
  assert.equal(r.assessment, 'retry')
  assert.throws(() => validateReply({ de: 'Hallo!' }, data))
})
test('tutor moves on after a learner gives a location and avoids mixed-language questions', () => {
  const data = {
    unit: 0,
    history: [
      { role: 'assistant' as const, content: 'Hallo! Woher kommst du?' },
      { role: 'user' as const, content: 'Ich komme aus Australien.' },
    ],
    focus: [],
    immersion: false,
  }
  for (const de of ['Hallo! Woher kommst du?', 'Nice to meet you. Wer bist du?']) {
    const r = validateReply({ de, en: 'Hi! Where are you from?' }, data)
    assert.equal(r.de, 'Wo wohnst du jetzt?')
    assert.equal(r.en, 'Where do you live now?')
  }
})
