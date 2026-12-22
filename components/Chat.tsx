import { useEffect, useRef, useState } from 'react'
import { ArrowUp, AudioLines, Check, Languages, Lightbulb } from 'lucide-react'
import { guided, replySchema, type Reply, type Dialogue } from '@/lib/tutor'
import { mistakes } from '@/lib/learning'
import { useApp, MicButton, play, Speaker, Spinner, voiceRate, stopAudio } from './common'
type Message =
  { role: 'user'; text: string } | { role: 'assistant'; text: string; reply: Reply; source: string }
function TutorLine({ message }: { message: Extract<Message, { role: 'assistant' }> }) {
  const { p, l } = useApp()
  const [translated, translate] = useState(!p.immersion && l.level === 'A1'),
    [hint, show] = useState(false)
  const { reply: r, source } = message
  return (
    <article>
      {r.correction && (
        <div className="example">
          <strong>Try saying</strong>
          <p>{r.correction}</p>
          {!p.immersion && <small>{r.tip}</small>}
        </div>
      )}
      <small>{source}</small>
      <div className="bubble">
        <div className="between">
          <span lang="de">{r.de}</span>
          <Speaker text={r.de} />
        </div>
        {translated && <p>{r.en}</p>}
      </div>
      <div className="line actions">
        <button onClick={() => translate(!translated)}>
          <Languages size={16} />
          {translated ? 'Hide English' : 'Translate'}
        </button>
        <button onClick={() => show(!hint)}>
          <Lightbulb size={16} />
          {hint ? 'Hide help' : 'Explain'}
        </button>
      </div>
      {hint && (
        <div className="example">
          <p>{r.tip || l.tip}</p>
          <strong>{source === 'AI tutor' ? 'Natural phrasing' : 'Example'}</strong>
          <p>{r.alternative || l.turns[0].reply}</p>
        </div>
      )}
    </article>
  )
}
export function Chat({ finish }: { finish: (s: string) => void }) {
  const { p, update, active, l, today, auth, notice, open } = useApp()
  const first = l.turns[0]
  const [messages, set] = useState<Message[]>([
    {
      role: 'assistant',
      text: first.ask,
      source: l.scene,
      reply: {
        de: first.ask,
        en: first.meaning,
        alternative: first.reply,
        correction: '',
        tip: l.tip,
        assessment: 'unrated',
      },
    },
  ])
  const [value, type] = useState(''),
    [busy, wait] = useState(false),
    [partial, stream] = useState(''),
    [seconds, spoken] = useState(0),
    [turn, advance] = useState(0),
    [manual, guide] = useState(false)
  const controller = useRef<AbortController | null>(null),
    input = useRef<HTMLInputElement>(null),
    thread = useRef<HTMLDivElement>(null)
  const ai = active && !manual
  useEffect(
    () => () => {
      controller.current?.abort()
      stopAudio()
    },
    [],
  )
  useEffect(() => {
    const div = thread.current
    if (div) div.scrollTop = div.scrollHeight
  }, [messages, partial, busy])
  async function send() {
    const text = value.trim()
    if (!text || busy) return
    stopAudio()
    wait(true)
    type('')
    const next: Message[] = [...messages, { role: 'user', text }]
    set(next)
    const data: Dialogue = {
      unit: l.id,
      immersion: p.immersion,
      history: next.slice(-10).map((m) => ({ role: m.role, content: m.text })),
      focus: mistakes(p)
        .slice(0, 3)
        .map((m) => m.fix.slice(0, 450)),
    }
    let answer: Reply | undefined,
      tokens = 0
    if (ai) {
      controller.current = new AbortController()
      try {
        const res = await fetch('/api/tutor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
          signal: controller.current.signal,
        })
        if (res.status === 401) auth(false)
        if (!res.ok || !res.body) throw Error(String(res.status))
        const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
        let buffer = ''
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          buffer += value
          const rows = buffer.split('\n')
          buffer = rows.pop()!
          for (const row of rows) {
            const v = JSON.parse(row)
            if (v.partial) stream(v.partial)
            if (v.answer) {
              answer = replySchema.parse(v.answer)
              tokens = v.tokens
            }
          }
        }
        if (!answer) throw Error()
      } catch (e) {
        if (controller.current.signal.aborted) return
        notice(
          e instanceof Error && e.message === '429'
            ? 'AI rate limit reached. Using guided dialogue.'
            : 'AI unavailable. Continuing with guided dialogue.',
        )
      }
    }
    const r = answer ?? guided(l, turn, text)
    set([
      ...next,
      { role: 'assistant', text: r.de, reply: r, source: answer ? 'AI tutor' : 'Guided dialogue' },
    ])
    const ok = r.assessment === 'unrated' ? null : r.assessment === 'clear'
    update((v) => ({
      ...v,
      events: [
        ...v.events,
        {
          unit: l.id,
          day: today,
          skill: 'Conversation',
          ok,
          spoken: seconds,
          aiTokens: tokens,
          ...(ok === false && r.correction ? { problem: text, fix: r.correction } : {}),
        },
      ],
    }))
    if (answer || !r.de.includes(l.turns[turn % 3].ask)) advance((n) => n + 1)
    if (p.auto) play(r.de, voiceRate(p, l), notice)
    wait(false)
    stream('')
    spoken(0)
    input.current?.focus()
  }
  return (
    <section className="card chat stack">
      <div className="between">
        <div className="line">
          <span className="tile t1">
            <AudioLines />
          </span>
          <div>
            <h3>{ai ? 'AI tutor' : 'Guided dialogue'}</h3>
            {active ? (
              <button className="link" onClick={() => guide(!manual)}>
                {manual ? 'Use AI tutor' : 'Use guided prompts'}
              </button>
            ) : (
              <button className="link" onClick={() => open('Profile')}>
                Sign in for AI
              </button>
            )}
          </div>
        </div>
        <button
          className="outline"
          disabled={busy || messages.length < 2}
          onClick={() =>
            finish(
              Math.floor(messages.length / 2) + ' replies practised. Find any corrections in Progress.',
            )
          }
        >
          <Check size={17} />
          Finish
        </button>
      </div>
      <div className="thread stack" ref={thread} aria-live="polite">
        {messages.map((m, i) =>
          m.role === 'user' ? (
            <div className="bubble me" key={i}>
              {m.text}
            </div>
          ) : (
            <TutorLine message={m} key={i} />
          ),
        )}
        {busy && (
          <div className="line">
            <Spinner />
            {partial || 'Thinking…'}
          </div>
        )}
        {!ai && turn >= 3 && <p>Dialogue complete. Finish or try again with different answers.</p>}
      </div>
      {!p.immersion && !ai && <p className="hint">Try · {l.turns[turn % 3].reply}</p>}
      <form
        className="line compose"
        onSubmit={(e) => {
          e.preventDefault()
          send()
        }}
      >
        <MicButton
          onText={(s, n) => {
            type(s)
            spoken(n)
            input.current?.focus()
          }}
        />
        <input
          ref={input}
          value={value}
          maxLength={650}
          aria-label="Message"
          placeholder="Schreib auf Deutsch …"
          lang="de"
          onChange={(e) => type(e.target.value)}
        />
        <button className="primary" disabled={!value.trim() || busy} aria-label="Send">
          <ArrowUp size={21} />
        </button>
      </form>
      <small>
        Check your transcript before sending. Your browser may process voice remotely. Transcription
        isn’t a pronunciation score.
      </small>
    </section>
  )
}
