import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
const btn = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const navigate = async (p: Page, name: string) => {
  if (await btn(p, 'Menu').isVisible()) await btn(p, 'Menu').click()
  await p.getByRole('link', { name, exact: true }).click()
}
test('daily recall, grammar, listening, conversation and persistence', async ({ page: p }) => {
  const errors: string[] = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto('/')
  await expect(p.locator('.hero')).toBeVisible()
  await btn(p, 'Save to vocabulary').click()
  await p.getByLabel('Session length').selectOption('15')
  await btn(p, 'Start session').click()
  for (let i = 0; i < 3; i++) {
    await btn(p, 'Reveal answer').click()
    await btn(p, i ? 'Good' : 'Again').click()
  }
  await p.getByText(/Next · Vocabulary/).click()
  for (const [i, target] of ['heiße', 'komme', 'wohne'].entries()) {
    await p.getByLabel('Your answer').fill(i === 0 ? 'bist' : target)
    await btn(p, 'Check').click()
    if (i === 0) await expect(p.getByText(/Correct answer/)).toBeVisible()
    await btn(p, i === 2 ? 'Finish' : 'Next').click()
  }
  await p.getByText(/Next · Listening/).click()
  const audio = p.waitForResponse((r) => r.url().includes('/audio/') && r.ok())
  await btn(p, 'Play German audio').click()
  await audio
  for (const [i, a] of [
    'Hi! I’m Lena. What’s your name?',
    'Where are you from?',
    'Where do you live now?',
  ].entries()) {
    await btn(p, a).click()
    await btn(p, i === 2 ? 'Finish' : 'Next').click()
  }
  await p.getByText(/Next · Conversation/).click()
  for (const a of ['Ich heiße Maria', 'Ich kommen aus England.', 'Ich wohne in Berlin.']) {
    await p.getByLabel('Message').fill(a)
    await btn(p, 'Send').click()
  }
  await expect(p.getByText('Try saying')).toBeVisible()
  await btn(p, 'Finish').click()
  await btn(p, 'Back to today').click()
  await expect(p.getByText('4 of 4')).toBeVisible()
  await p.reload()
  await expect(p.getByText('4 of 4')).toBeVisible()
  await navigate(p, 'Vocabulary')
  await btn(p, 'Saved').click()
  await expect(p.locator('.word')).toHaveCount(1)
  await navigate(p, 'Progress')
  await expect(
    p
      .locator('.between')
      .filter({ hasText: /^Listening/ })
      .locator('strong'),
  ).toHaveText('100%')
  expect(errors).toEqual([])
})
test('six sections and theme fit mobile, tablet and desktop', async ({ page: p }) => {
  await p.goto('/')
  await expect(p.locator('.hero')).toBeVisible()
  await btn(p, 'Settings').click()
  await btn(p, 'dark').click()
  await btn(p, 'Close').click()
  await p.reload()
  await expect(p.locator('html')).toHaveAttribute('data-theme', 'dark')
  for (const width of [360, 768, 1280]) {
    await p.setViewportSize({ width, height: 820 })
    for (const page of ['Today', 'Conversation', 'Lessons', 'Vocabulary', 'Grammar', 'Progress']) {
      await navigate(p, page)
      await expect(p.locator('main h1')).toBeVisible()
      expect(
        await p.evaluate(() => document.documentElement.scrollWidth),
        page + ' at ' + width,
      ).toBeLessThanOrEqual(width)
    }
  }
  await navigate(p, 'Lessons')
  await btn(p, 'B2').click()
  await p.locator('.unit').first().click()
  await btn(p, 'Use in today’s plan').click()
  await expect(p.locator('.hero h2')).toHaveText('Interviewing for a job')
})
test('recognition controls and keyboard fallback', async ({ page: p }) => {
  await p.addInitScript(() => {
    Object.defineProperty(window, 'SpeechRecognition', {
      configurable: true,
      value: class {
        onresult!: (e: unknown) => void
        onend!: () => void
        start() {
          setTimeout(() => {
            this.onresult({ results: [[{ transcript: 'Ich heiße Chris.' }]] })
            this.onend()
          }, 120)
        }
        abort() {}
      },
    })
  })
  await p.goto('/#conversation')
  await btn(p, 'Start talking').click()
  await btn(p, 'Speak German').click()
  await expect(p.getByLabel('Message')).toHaveValue('Ich heiße Chris.')
  await btn(p, 'Send').click()
  await expect(p.getByText('Woher kommst du?')).toBeVisible()
  await p.evaluate(() => {
    for (const name of ['webkitSpeechRecognition', 'SpeechRecognition'])
      Object.defineProperty(window, name, { value: undefined, configurable: true })
  })
  await btn(p, 'Speak German').click()
  await expect(p.getByRole('status')).toContainText('Microphone unavailable')
  await p.getByLabel('Message').fill('Ich komme aus England.')
  await btn(p, 'Send').click()
  await expect(p.getByText('Wo wohnst du jetzt?')).toBeVisible()
})
test('session rejects unauthenticated requests, handles provider outage and signs out', async ({
  page: p,
}) => {
  await p.goto('/')
  await expect(p.locator('.hero')).toBeVisible()
  const status = await p.evaluate(
    async () =>
      (
        await fetch('/api/tutor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: '{}',
        })
      ).status,
  )
  expect(status).toBe(401)
  if (!process.env.OWNER_FILE) return
  await btn(p, 'Profile').click()
  await p.getByLabel('Tutor access key').fill(readFileSync(process.env.OWNER_FILE, 'utf8').trim())
  await btn(p, 'Sign in').click()
  await expect(btn(p, 'Sign out')).toBeVisible()
  await btn(p, 'Close').click()
  await p.reload()
  await expect(p.locator('.hero')).toBeVisible()
  await navigate(p, 'Conversation')
  await btn(p, 'Start talking').click()
  await expect(p.getByText('Use guided prompts')).toBeVisible()
  await p.route('**/api/tutor', (r) => r.fulfill({ status: 503 }))
  await p.getByLabel('Message').fill('Ich heiße Alex.')
  await btn(p, 'Send').click()
  await expect(p.getByText('Woher kommst du?')).toBeVisible()
  await btn(p, 'Profile').click()
  await btn(p, 'Sign out').click()
  await expect(btn(p, 'Sign in')).toBeVisible()
})

test('weekly assessment persists, wrong answers create targeted exercises', async ({ page: p }) => {
  await p.goto('/#progress')
  await btn(p, 'Weekly assessment').click()
  for (let i = 0; i < 6; i++) {
    if (i % 3 === 1) {
      await p.locator('.options button').first().click()
    } else {
      await p.getByLabel('Your answer').fill('falsch')
      await btn(p, 'Check').click()
    }
    await btn(p, i === 5 ? 'Finish' : 'Next').click()
  }
  await btn(p, 'See progress').click()
  await p.reload()
  await expect(p.getByText(/Weekly assessment · \d+%/)).toBeVisible()
  await p.locator('.problem').filter({ hasText: 'Grammar' }).first().click()
  await expect(p.getByText(/Your last answer/)).toBeVisible()
  await p.getByLabel('Your answer').fill('heiße')
  await btn(p, 'Check').click()
  await expect(p.getByText('Match!')).toBeVisible()
  await btn(p, 'Finish').click()
  await btn(p, 'Use it in conversation').click()
  await expect(p.getByLabel('Message')).toBeVisible()
})
test('dictation, text repetition, minimal pairs and regional alternatives', async ({ page: p }) => {
  await p.goto('/#conversation')
  for (const name of ['Dictation', 'Repeat after me', 'Minimal pairs', 'Regional German']) {
    await btn(p, name).click()
    if (name !== 'Repeat after me') await btn(p, 'Show transcript').click()
    await expect(p.locator('[lang=de]').first()).toBeVisible()
    if (name === 'Minimal pairs' || name === 'Regional German')
      await p.locator('.options button').first().click()
    else {
      await p.getByLabel('Your answer').fill('Ich heiße Alex.')
      await btn(p, 'Check').click()
    }
    await btn(p, 'Next').click()
    await btn(p, 'Back').click()
  }
})
test('live AI responds in German with correction', async ({ page: p }) => {
  test.skip(!process.env.LIVE_AI || !process.env.OWNER_FILE)
  await p.goto('/#conversation')
  await expect(btn(p, 'Start talking')).toBeVisible()
  await btn(p, 'Profile').click()
  await p.getByLabel('Tutor access key').fill(readFileSync(process.env.OWNER_FILE!, 'utf8').trim())
  await btn(p, 'Sign in').click()
  await expect(btn(p, 'Sign out')).toBeVisible()
  await btn(p, 'Close').click()
  await btn(p, 'Start talking').click()
  await p.getByLabel('Message').fill('Ich heißen Max.')
  await btn(p, 'Send').click()
  await expect(p.locator('article > small').filter({ hasText: 'AI tutor' })).toBeVisible({
    timeout: 55000,
  })
  await expect(p.getByText('Try saying')).toBeVisible()
  await expect(p.locator('.thread article').last().locator('.bubble span')).not.toBeEmpty()
  await btn(p, 'Profile').click()
  await btn(p, 'Sign out').click()
  await expect(btn(p, 'Sign in')).toBeVisible()
})
