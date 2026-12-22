import { useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Clock3,
  Headphones,
  Layers,
  MessagesSquare,
  AudioLines,
  Quote,
  ChartNoAxesColumn,
  Sun,
  Moon,
  Sunrise,
} from 'lucide-react'
import { allocation, phraseId, due, shift, week } from '@/lib/learning'
import { phrases } from '@/lib/curriculum'
import { useApp, Speaker, Save, num, tasks } from './common'
export function Today() {
  const { p, l, update, start, today } = useApp(),
    [show, set] = useState(false)
  const date = new Date(today + 'T12:00:00'),
    hour = new Date().getHours()
  const greeting = hour < 5 || hour >= 18 ? 'Guten Abend' : hour < 12 ? 'Guten Morgen' : 'Guten Tag'
  const SunIcon = hour < 5 || hour >= 18 ? Moon : hour < 12 ? Sunrise : Sun
  const done = p.completed[today] ?? [],
    mins = allocation(p),
    next = tasks.findIndex((_, i) => !done.includes(i))
  const id = phraseId(p, today),
    [de, en] = phrases[id - 1000]
  const count = due(p).length
  const steps = [
    {
      name: 'Phrase review',
      text: count ? count + ' phrases due for review' : 'Build recall with useful phrases',
      icon: Layers,
    },
    { name: 'Vocabulary & grammar', text: l.grammar + ' in context', icon: BookOpen },
    { name: 'Listening practice', text: 'Listen to a short dialogue', icon: Headphones },
    { name: 'Conversation', text: 'Practise speaking with your tutor', icon: MessagesSquare },
  ]
  const begin = (i: number) => start({ kind: tasks[i], l, step: i })
  const level = { A1: 'Beginner', A2: 'Elementary', B1: 'Intermediate', B2: 'Upper intermediate' }[
    l.level
  ]
  return (
    <>
      <section className="between welcome">
        <div>
          <h1>
            {greeting}
            {p.name ? ', ' + p.name : ''}! <SunIcon className="sun" size={33} />
          </h1>
          <p>{date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        </div>
        <div className="controls">
          <label className="outline time">
            <Clock3 size={17} />
            {p.minutes} min
            <ChevronDown size={16} />
            <select
              aria-label="Session length"
              value={p.minutes}
              onChange={(e) => update({ minutes: Number(e.target.value) })}
            >
              {[15, 30, 45, 60].map((m) => (
                <option key={m} value={m}>
                  {m} min
                </option>
              ))}
            </select>
          </label>
          <button
            className="outline immersion"
            aria-pressed={p.immersion}
            onClick={() => update({ immersion: !p.immersion })}
          >
            <AudioLines size={18} /> Immersion
            <span className="switch" />
          </button>
        </div>
      </section>
      <section className="hero">
        <div className="eyebrow">
          <span>
            <ChartNoAxesColumn size={15} strokeWidth={3} />
            {l.level} · {level}
          </span>
          Lesson {num(l.id + 1)}
        </div>
        <h2>{l.title}</h2>
        <p>
          {l.id === 0
            ? 'Learn to greet someone, say your name and share where you’re from.'
            : 'Practise ' + l.grammar.toLowerCase() + ' through a real conversation in German.'}
        </p>
        <button className="primary" onClick={() => begin(Math.max(0, next))}>
          {next === -1 ? 'Practise again' : done.length ? 'Continue session' : 'Start session'}{' '}
          <ArrowRight size={19} />
        </button>
      </section>
      <div className="todayGrid">
        <section className="card plan">
          <div className="between">
            <h2>Today’s plan</h2>
            <div className="progressLabel">
              <span>{done.length} of 4</span>
              <div className="meter">
                <b style={{ width: done.length * 25 + '%' }} />
              </div>
            </div>
          </div>
          {steps.map(({ name, icon: Icon, text }, i) => (
            <button key={i} className="planRow" onClick={() => begin(i)}>
              <span className={'tile t' + i}>{done.includes(i) ? <Check /> : <Icon />}</span>
              <span className="rowTitle">
                {name}
                <small>{text}</small>
              </span>
              <span className="mins">{mins[i]} min</span>
              <ChevronRight size={19} />
            </button>
          ))}
        </section>
        <section className="card phrase">
          <div className="between">
            <h2>
              <Quote fill="currentColor" size={21} />
              Phrase of the day
            </h2>
            <Save id={id} />
          </div>
          <div className="phraseText">
            <h3 lang="de">{de}</h3>
            <Speaker text={de} />
          </div>
          {!p.immersion || show ? (
            <p>{en}</p>
          ) : (
            <button className="link" onClick={() => set(true)}>
              Translate
            </button>
          )}
          <div className="drawing" />
        </section>
      </div>
      {shift(p.starts, 6) <= today && p.checks[week(today)] === undefined && (
        <button className="outline spaced" onClick={() => start({ kind: 'check', l })}>
          Your weekly assessment is ready <ArrowRight />
        </button>
      )}
    </>
  )
}
