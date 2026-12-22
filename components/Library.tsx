import { useState } from 'react'
import {
  ArrowRight,
  ChevronRight,
  Headphones,
  MessagesSquare,
  BookOpen,
  Volume2,
  PencilLine,
  AudioLines,
  Globe2,
  Bookmark,
  Search,
  CalendarCheck,
  GraduationCap,
} from 'lucide-react'
import { lessons, levels, phrases, vocabulary, type Lesson } from '@/lib/curriculum'
import { accuracy, due, estimate, mastery, mistakes, normal, shift, skills, week } from '@/lib/learning'
import { Dialog, Save, Speaker, duration, num, percent, useApp } from './common'

function Bands({ band, choose }: { band: string; choose: (s: string) => void }) {
  return (
    <div className="tabs">
      {['All', ...levels].map((s) => (
        <button key={s} onClick={() => choose(s)} aria-pressed={s === band}>
          {s}
        </button>
      ))}
    </div>
  )
}
export function Library({ page }: { page: 'Conversation' | 'Lessons' | 'Grammar' }) {
  const { l, p, update, start, go, active, open, today } = useApp()
  const chat = page === 'Conversation',
    grammar = page === 'Grammar'
  const [band, choose] = useState('All'),
    [unit, pick] = useState<Lesson>(),
    [query, filter] = useState('')
  const next = grammar
    ? lessons[
        mistakes(p).find((m) =>
          p.events.some((e) => e.unit === m.unit && e.skill === 'Grammar' && !e.ok),
        )?.unit ?? l.id
      ]
    : l
  const list = lessons.filter(
    (u) =>
      (band === 'All' || u.level === band) &&
      normal([u.title, u.scene, u.interest, u.grammar].join(' ')).includes(normal(query)),
  )
  return (
    <div className="stack library">
      <div className="heading">
        <h1>{page}</h1>
        <p>
          {chat
            ? 'Choose a situation and speak or type in German.'
            : grammar
              ? 'Practise one pattern at a time, then use it in conversation.'
              : 'Everyday German from your first introduction to professional discussions.'}
        </p>
      </div>
      <section className="feature between">
        <div>
          <span className="caps">
            {chat ? (active ? 'AI tutor' : 'Guided dialogue') : 'Recommended'} · {next.level}
          </span>
          <h2>{grammar ? next.grammar : chat ? next.scene : next.title}</h2>
          {chat && !active ? (
            <button className="link" onClick={() => open('Profile')}>
              Sign in for free AI conversation <ArrowRight size={16} />
            </button>
          ) : (
            <p>{chat ? 'Use the mic or send a message.' : grammar ? next.tip : next.grammar}</p>
          )}
        </div>
        <button
          className="primary"
          onClick={() =>
            chat || grammar ? start({ kind: chat ? 'chat' : 'grammar', l: next }) : pick(next)
          }
        >
          {chat ? 'Start talking' : grammar ? 'Practise now' : 'Open lesson'}
          <ArrowRight size={18} />
        </button>
      </section>
      {!grammar && (
        <div className="chips">
          {(
            [
              ['repeat', 'Repeat after me', Volume2],
              ['dictation', 'Dictation', PencilLine],
              ['pairs', 'Minimal pairs', AudioLines],
              ['regional', 'Regional German', Globe2],
            ] as const
          ).map(([kind, text, Icon]) => (
            <button key={kind} onClick={() => start({ l, kind })}>
              <Icon size={17} />
              {text}
            </button>
          ))}
        </div>
      )}
      <div className="between filters">
        <Bands band={band} choose={choose} />
        <label className="search">
          <Search size={18} />
          <input
            type="search"
            placeholder={'Search ' + page.toLowerCase()}
            value={query}
            onChange={(e) => filter(e.target.value)}
          />
        </label>
      </div>
      <div className="units">
        {list.map((u) => (
          <button
            key={u.id}
            className="card unit"
            onClick={() => (chat ? start({ kind: 'chat', l: u }) : pick(u))}
          >
            <div className="between">
              <span className="caps">
                {u.level} · {chat ? u.interest : 'Lesson ' + num(u.id + 1)}
              </span>
              <ChevronRight className="chev" size={18} />
            </div>
            <h3>{grammar ? u.grammar : chat ? u.scene : u.title}</h3>
            <p>{grammar ? u.turns[0].reply : chat ? u.turns[0].ask : u.grammar}</p>
            {!chat && (
              <div className="progressLabel">
                <div className="meter">
                  <b style={{ width: mastery(p, u.id) + '%' }} />
                </div>
                {mastery(p, u.id)}% mastery
              </div>
            )}
          </button>
        ))}
      </div>
      {!list.length && <p>No matching topics. Try another level or search.</p>}
      {unit && (
        <Dialog title={grammar ? unit.grammar : unit.title} close={() => pick(undefined)}>
          <div className="stack">
            <span className="caps">
              {unit.level} · {unit.scene}
            </span>
            <p>{unit.tip}</p>
            {unit.turns.map((t) => (
              <div className="example" key={t.ask}>
                <div className="between">
                  <div>
                    <strong lang="de">{t.ask}</strong>
                    {!p.immersion && <p>{t.meaning}</p>}
                  </div>
                  <Speaker text={t.ask} />
                </div>
                <div className="between">
                  <div>
                    <span lang="de">{t.reply}</span>
                    {!p.immersion && <p>{t.answer}</p>}
                  </div>
                  <Speaker text={t.reply} />
                </div>
              </div>
            ))}
            <div className="chips">
              {(
                [
                  ['grammar', 'Grammar', BookOpen],
                  ['listen', 'Listen', Headphones],
                  ['chat', 'Speak', MessagesSquare],
                ] as const
              ).map(([kind, label, Icon]) => (
                <button key={kind} onClick={() => start({ l: unit, kind })}>
                  <Icon size={17} />
                  {label}
                </button>
              ))}
            </div>
            <button
              className="primary"
              onClick={() => {
                update({
                  focus: unit.id,
                  completed: { ...p.completed, [today]: [] },
                })
                go('Today')
              }}
            >
              Use in today’s plan <ArrowRight size={18} />
            </button>
            {p.focus !== undefined && (
              <button
                className="link"
                onClick={() => {
                  update({ focus: undefined })
                  go('Today')
                }}
              >
                Resume adaptive lessons
              </button>
            )}
          </div>
        </Dialog>
      )}
    </div>
  )
}

export function Words() {
  const { p, start, l } = useApp(),
    [query, search] = useState(''),
    [filter, set] = useState('All'),
    [selected, select] = useState<number>()
  const ready = due(p)
  const list = [
    ...vocabulary,
    ...phrases.map(([de, en], i) => ({
      de,
      en,
      id: 1000 + i,
      level: 'A1',
      context: 'Social life',
      example: '',
      gender: '',
      plural: '',
      unit: 0,
      importance: 'Everyday',
      dialogue: true,
    })),
  ].filter(
    (v) =>
      (filter === 'Saved'
        ? p.saved.includes(v.id)
        : filter === 'Due'
          ? ready.includes(v.id)
          : filter === 'Learning'
            ? p.cards[v.id]
            : true) && normal(v.de + ' ' + v.en + ' ' + v.context).includes(normal(query)),
  )
  const v = list.find((v) => v.id === selected),
    c = v && p.cards[v.id]
  return (
    <div className="stack">
      <div className="between heading">
        <div>
          <h1>Vocabulary</h1>
          <p>
            {Object.keys(p.cards).length} studied · {ready.length} due · {p.saved.length} saved
          </p>
        </div>
        <button
          className="primary"
          disabled={!list.length}
          onClick={() =>
            start({
              kind: 'cards',
              l,
              ids: filter === 'All' && !query ? undefined : list.map((v) => v.id),
            })
          }
        >
          Review phrases <ArrowRight size={18} />
        </button>
      </div>
      <div className="between filters">
        <div className="tabs">
          {['All', 'Learning', 'Due', 'Saved'].map((t) => (
            <button key={t} aria-pressed={filter === t} onClick={() => set(t)}>
              {t}
            </button>
          ))}
        </div>
        <label className="search">
          <Search size={18} />
          <input
            type="search"
            placeholder="German or English"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
      </div>
      <div className="card words">
        {list.map((v) => (
          <div className="line word" key={v.id}>
            <Speaker text={v.de} />
            <button onClick={() => select(v.id)}>
              <span>
                <strong lang="de">{v.de}</strong>
                <small>{v.en}</small>
              </span>
              <small>
                {v.level} · {v.context}
              </small>
            </button>
            <Save id={v.id} />
          </div>
        ))}
        {!list.length && (
          <p className="line">
            <Bookmark size={19} />
            {filter === 'Saved'
              ? 'Bookmark phrases to review them here.'
              : filter === 'Due'
                ? 'No reviews due right now.'
                : 'No matching entries yet.'}
          </p>
        )}
      </div>
      {v && (
        <Dialog title={v.de} close={() => select(undefined)}>
          <div className="stack">
            <div className="between">
              <h3>{v.en}</h3>
              <Speaker text={v.de} />
            </div>
            <p>
              {v.level} · {v.context} · {v.importance}
            </p>
            {v.gender && (
              <p>
                {v.gender} · {v.plural ? 'Plural: die ' + v.plural : 'Usually singular'}
              </p>
            )}
            {v.example && (
              <div className="example">
                <small>{v.dialogue ? 'In conversation' : 'Example'}</small>
                <div className="between">
                  {v.example}
                  <Speaker text={v.example} />
                </div>
              </div>
            )}
            <p>
              {c
                ? c.reps +
                  ' reviews · ' +
                  c.lapses +
                  ' lapses · ' +
                  (c.stability >= 21 ? 'Retained' : c.stability >= 5 ? 'Familiar' : 'Learning')
                : 'New phrase'}
            </p>
            {c && (
              <small>
                Missed recalls ·{' '}
                {p.events.filter((e) => e.skill === 'Review' && e.fix === v.de && e.ok === false).length}
              </small>
            )}
            {c && <p>Next review · {new Date(c.due).toLocaleString()}</p>}
            <button
              className="primary"
              onClick={() => start({ kind: 'cards', l: lessons[v.unit], ids: [v.id] })}
            >
              Practise this phrase
            </button>
          </div>
        </Dialog>
      )}
    </div>
  )
}
export function Progress() {
  const { p, today, start, l, go } = useApp(),
    monday = week(today)
  const [offset, set] = useState(0)
  const days = Array.from({ length: 7 }, (_, i) => shift(monday, i + offset * 7))
  const total = days.reduce((s, d) => s + (p.time[d] ?? 0), 0)
  const events = p.events.filter((e) => days.includes(e.day))
  const max = Math.max(...days.map((d) => p.time[d] ?? 0), 1)
  const tokens = p.events.reduce((s, e) => s + (e.aiTokens ?? 0), 0)
  const problems = mistakes(p)
  const previous = p.events.filter((e) => e.day >= shift(days[0], -7) && e.day < days[0])
  return (
    <div className="stack">
      <div className="between heading">
        <div>
          <h1>Progress</h1>
          <p>Based on your practice on this device.</p>
        </div>
        <button className="primary" onClick={() => start({ l, kind: 'check' })}>
          <CalendarCheck size={18} />
          Weekly assessment
        </button>
      </div>
      <div className="units">
        <div className="card stat">
          <p>Estimated CEFR</p>
          <h2>{estimate(p)}</h2>
          <small>Practice estimate, not certification</small>
        </div>
        <div className="card stat">
          <p>Vocabulary retained</p>
          <h2>{Object.values(p.cards).filter((c) => c.stability >= 21).length}</h2>
          <small>FSRS stability of 21 days or more</small>
        </div>
        <div className="card stat">
          <p>Speaking practice</p>
          <h2>{duration(p.events.reduce((s, e) => s + (e.spoken ?? 0), 0))}</h2>
          <small>Microphone time with a transcript</small>
        </div>
      </div>
      <div className="grid2">
        <div className="card stack">
          <div className="between">
            <h2>Study time</h2>
            <div className="line">
              <button className="icon" aria-label="Previous week" onClick={() => set(offset - 1)}>
                <ChevronRight style={{ transform: 'rotate(180deg)' }} />
              </button>
              <button
                className="icon"
                disabled={!offset}
                aria-label="Next week"
                onClick={() => set(offset + 1)}
              >
                <ChevronRight />
              </button>
            </div>
          </div>
          <p>
            {duration(total)} · Week of {days[0]}
          </p>
          <div className="bars">
            {days.map((d, i) => (
              <div key={d}>
                <small>{duration(p.time[d] ?? 0)}</small>
                <i style={{ height: ((p.time[d] ?? 0) * 94) / max + 'px' }} />
                {'MTWTFSS'[i]}
              </div>
            ))}
          </div>
        </div>
        <div className="card stack">
          <h2>Weekly performance</h2>
          {skills.map((s) => (
            <div key={s} className="between">
              {s}
              <span className="line">
                {previous.some((e) => e.skill === s && e.ok !== null) && (
                  <small>Last week {percent(accuracy(previous.filter((e) => e.skill === s)))}</small>
                )}
                <strong>{percent(accuracy(events.filter((e) => e.skill === s)))}</strong>
              </span>
            </div>
          ))}
          <small>
            Share of successful attempts. Conversation includes assessed turns only. A dash means no
            results yet.
          </small>
        </div>
      </div>
      <div className="grid2">
        <div className="card stack">
          <h2>Review mistakes</h2>
          {problems.slice(0, 5).map((m, i) => (
            <button
              className="between problem"
              key={i}
              onClick={() => start({ l: lessons[m.unit], kind: 'repair', repair: m })}
            >
              <span>
                <small>
                  {m.skill} · {m.count}× · {m.text}
                </small>
                {m.fix}
              </span>
              <ChevronRight size={18} />
            </button>
          ))}
          {!problems.length && <p>Your corrections will appear here after practice.</p>}
        </div>
        <div className="card stack">
          <h2>Next up</h2>
          <p>
            {l.level} · {l.title}
          </p>
          <button className="secondary" onClick={() => go('Today')}>
            <GraduationCap size={19} /> Today’s plan
          </button>
          <p>
            Weekly assessment ·{' '}
            {p.checks[days[0]] === undefined ? 'No result yet' : percent(p.checks[days[0]])}
          </p>
          <small>
            Completed AI turns used {tokens.toLocaleString()} tokens across all weeks. Estimated model
            cost $0.
          </small>
        </div>
      </div>
    </div>
  )
}
