import { useState } from 'react'
import { ArrowRight, Check, ChevronLeft, RotateCcw, Volume2 } from 'lucide-react'
import { lessons, pairs, phrases, regional, vocabulary } from '@/lib/curriculum'
import { allocation, normal, queue, review, week, mistakes, type Skill } from '@/lib/learning'
import { useApp, Speaker, Save, MicButton, tasks, play, voiceRate, stopAudio, type Task } from './common'
import { Speed } from './Settings'
import { Chat } from './Chat'
const titles = {
  repair: 'Review a correction',
  cards: 'Phrase review',
  grammar: 'Vocabulary & grammar',
  listen: 'Listening practice',
  chat: 'Conversation',
  check: 'Weekly assessment',
  repeat: 'Repeat after me',
  dictation: 'Dictation',
  pairs: 'Minimal pairs',
  regional: 'Regional German',
}
export function Practice({ task, close }: { task: Task; close: () => void }) {
  const { p, update, start, today, go } = useApp()
  const { l, kind, step } = task
  const [minutes] = useState(() => (step === undefined ? 0 : allocation(p)[step]))
  const [result, set] = useState(''),
    done = p.completed[today] ?? []
  const next = tasks.findIndex((_, i) => !done.includes(i) && i !== step)
  function finish(summary: string) {
    stopAudio()
    set(summary)
    if (step !== undefined && !done.includes(step))
      update((v) => ({
        ...v,
        completed: { ...v.completed, [today]: [...done, step] },
        focus: done.length === 3 ? undefined : l.id,
      }))
    window.scrollTo(0, 0)
  }
  return (
    <section className="practice stack">
      <div className="between">
        <button className="link" onClick={close}>
          <ChevronLeft size={18} />
          Back
        </button>
        <span className="caps">
          {step === undefined ? l.level : 'Step ' + (step + 1) + ' of 4 · ' + minutes + ' min'}
        </span>
        <Speed />
      </div>
      {result ? (
        <div className="card exercise stack">
          <span className="tile t1">
            <Check />
          </span>
          <h2>{titles[kind]} complete</h2>
          <p>{result}</p>
          {step !== undefined && next !== -1 ? (
            <button className="primary" onClick={() => start({ l, kind: tasks[next], step: next })}>
              Next · {titles[tasks[next]]} <ArrowRight size={18} />
            </button>
          ) : kind === 'grammar' || kind === 'repair' ? (
            <button className="primary" onClick={() => start({ l, kind: 'chat' })}>
              Use it in conversation <ArrowRight size={18} />
            </button>
          ) : (
            <button className="primary" onClick={() => go(kind === 'check' ? 'Progress' : 'Today')}>
              {kind === 'check' ? 'See progress' : 'Back to today'}
            </button>
          )}
          <button className="link" onClick={() => set('')}>
            <RotateCcw size={16} /> More practice
          </button>
        </div>
      ) : (
        <>
          <div className="heading">
            <h1>{titles[kind]}</h1>
            <p>
              {kind === 'check'
                ? 'A mix of listening, grammar and recall from your current lessons.'
                : kind === 'pairs'
                  ? 'Listen for one difference in sound.'
                  : kind === 'regional'
                    ? 'Local expressions and regional voices where supported.'
                    : l.title + ' · ' + l.level}
            </p>
          </div>
          {kind === 'repair' && task.repair ? (
            <Repair item={task.repair} finish={finish} />
          ) : kind === 'cards' ? (
            <Cards task={task} finish={finish} />
          ) : kind === 'chat' ? (
            <Chat finish={finish} />
          ) : (
            <Drill task={task} finish={finish} />
          )}
        </>
      )}
    </section>
  )
}
type Props = { task: Task; finish: (s: string) => void }
function Cards({ task, finish }: Props) {
  const { p, update, today } = useApp()
  const [ids] = useState(() =>
    (task.ids ?? queue(p, task.l)).slice(0, task.ids ? 20 : Math.max(3, allocation(p)[0])),
  )
  const [i, index] = useState(0),
    [reveal, flip] = useState(false)
  const id = ids[i],
    item = vocabulary[id],
    de = item?.de ?? phrases[id - 1000][0],
    en = item?.en ?? phrases[id - 1000][1]
  const known = p.cards[id]?.reps > 0
  function grade(n: 1 | 2 | 3 | 4) {
    update((v) => ({
      ...v,
      cards: { ...v.cards, [id]: review(v.cards[id], n) },
      events: [
        ...v.events,
        {
          day: today,
          unit: item?.unit ?? task.l.id,
          skill: 'Review',
          ok: n > 1,
          ...(n === 1 ? { problem: en, fix: de } : {}),
        },
      ],
    }))
    if (i + 1 === ids.length)
      finish(ids.length + ' reviewed. The next review for each phrase is scheduled in Vocabulary.')
    else {
      stopAudio()
      index(i + 1)
      flip(false)
    }
  }
  return (
    <section className="card stack exercise">
      <div className="between">
        <span className="caps">
          {i + 1} / {ids.length} · {known ? 'Recall' : 'New'}
        </span>
        <Save id={id} />
      </div>
      <p>
        {known && !p.immersion ? 'Say this in German' : 'Recall the meaning, then say the German aloud'}
      </p>
      <h2 lang={known && !p.immersion ? 'en' : 'de'}>{known && !p.immersion ? en : de}</h2>
      {(!known || p.immersion) && <Speaker text={de} />}
      {reveal ? (
        <>
          <div className="example stack">
            <h3>{known && !p.immersion ? de : en}</h3>
            {known && !p.immersion && <Speaker text={de} />}
            {item && (
              <div>
                <small>{item.context}</small>
                <p>{item.example}</p>
              </div>
            )}
          </div>
          <p>How well did you remember?</p>
          <div className="ratings">
            {['Again', 'Hard', 'Good', 'Easy'].map((s, i) => (
              <button
                key={s}
                className={i === 2 ? 'primary' : 'outline'}
                onClick={() => grade((i + 1) as 1 | 2 | 3 | 4)}
              >
                {s}
              </button>
            ))}
          </div>
        </>
      ) : (
        <button className="primary" onClick={() => flip(true)}>
          Reveal answer
        </button>
      )}
    </section>
  )
}
function Drill({ task, finish }: Props) {
  const { l, kind } = task
  const { p, today, update, notice } = useApp()
  const [i, index] = useState(0),
    [value, type] = useState(''),
    [checked, mark] = useState<boolean>(),
    [hint, show] = useState(false),
    [hintUsed, used] = useState(false),
    [count, score] = useState(0),
    [seconds, spoken] = useState(0)
  const [round] = useState(() => {
    const weak = mistakes(p)
    const units = Array.from(
      new Set([
        l.id,
        ...weak.map((m) => m.unit),
        ...p.events
          .slice(-100)
          .reverse()
          .map((e) => e.unit),
      ]),
    )
    const first = l.turns
      .map((t, i) => ({ i, weight: weak.find((m) => m.fix === t.reply)?.count ?? 0 }))
      .sort((a, b) => b.weight - a.weight)
      .map((t) => t.i)
    const extra =
      task.step !== undefined && units.length > 1
        ? Math.min(units.length - 1, Math.floor(allocation(p)[task.step] / 3))
        : 0
    const n = kind === 'pairs' ? pairs.length : kind === 'check' ? 6 : 3 + extra
    return Array.from({ length: n }, (_, j) => {
      const lesson =
        kind === 'check'
          ? lessons[units[j % units.length]]
          : j < 3 || kind === 'pairs'
            ? l
            : lessons[units[j - 2]]
      const missed = lesson.turns.find((t) => weak.some((m) => m.fix === t.reply || m.fix === t.meaning))
      const turn =
        j >= 3 && kind !== 'check' && missed
          ? missed
          : lesson.turns[kind === 'check' ? (j + Math.floor(j / 3)) % 3 : first[j % 3]]
      const mode = kind === 'check' ? (['grammar', 'listen', 'dictation'] as const)[j % 3] : kind
      const ix = Math.random() < 0.5 ? 0 : 1
      const answer =
        mode === 'grammar'
          ? turn.target
          : mode === 'listen'
            ? turn.meaning
            : mode === 'pairs'
              ? pairs[j][ix]
              : mode === 'regional'
                ? regional[j][2]
                : turn.reply
      const speech =
        mode === 'listen'
          ? turn.ask
          : mode === 'pairs'
            ? answer
            : mode === 'regional'
              ? regional[j][1]
              : turn.reply
      const choices =
        mode === 'listen'
          ? lesson.turns.map((t) => t.meaning)
          : mode === 'pairs'
            ? pairs[j].slice(0, 2)
            : mode === 'regional'
              ? regional.map((r) => r[2])
              : []
      for (let k = choices.length - 1; k > 0; k--) {
        const a = Math.floor(Math.random() * (k + 1))
        ;[choices[k], choices[a]] = [choices[a], choices[k]]
      }
      return { lesson, turn, mode, answer, speech, choices }
    })
  })
  const { lesson, turn, mode, answer, speech, choices } = round[i]
  const grammar = mode === 'grammar',
    pair = mode === 'pairs',
    repeat = mode === 'repeat',
    regionalMode = mode === 'regional',
    graded = checked !== undefined
  const skill: Skill = grammar
    ? 'Grammar'
    : repeat
      ? 'Conversation'
      : mode === 'dictation' && kind === 'check'
        ? 'Review'
        : 'Listening'
  const intro = grammar
    ? 'Complete the German reply'
    : pair
      ? 'Which word did you hear?'
      : repeat
        ? 'Listen, repeat, then compare your transcript'
        : mode === 'dictation'
          ? 'Write what you hear'
          : 'Choose the English meaning'
  function check(raw: string) {
    if (graded || !raw.trim()) return
    type(raw)
    const ok = normal(raw) === normal(answer)
    mark(ok)
    if (ok && !hintUsed) score((s) => s + 1)
    update((v) => ({
      ...v,
      events: [
        ...v.events,
        {
          day: today,
          unit: lesson.id,
          skill,
          ok: repeat || (hintUsed && ok) ? null : ok,
          assessment: kind === 'check',
          spoken: seconds,
          ...(!ok ? { problem: raw, fix: grammar ? turn.reply : answer } : {}),
        },
      ],
    }))
  }
  function next() {
    stopAudio()
    if (i === round.length - 1) {
      if (kind === 'check')
        update((v) => ({
          ...v,
          checks: { ...v.checks, [week(today)]: Math.round((100 * count) / round.length) },
        }))
      finish(
        repeat
          ? count + ' of ' + round.length + ' transcripts or typed replies matched the text.'
          : count +
              ' of ' +
              round.length +
              ' correct without hints. ' +
              (count === round.length
                ? 'Try using the phrases in conversation.'
                : 'Review corrections in Progress.'),
      )
    } else {
      index(i + 1)
      type('')
      mark(undefined)
      show(false)
      used(false)
      spoken(0)
    }
  }
  return (
    <section className="card stack exercise">
      <span className="caps">
        {i + 1} / {round.length} ·{' '}
        {grammar ? lesson.grammar : regionalMode ? regional[i][3] : titles[mode]}
      </span>
      <p>{intro}</p>
      {grammar ? (
        <>
          <div className="line">
            {turn.ask}
            <Speaker text={turn.ask} />
          </div>
          <h2 lang="de">{graded ? turn.reply : turn.gap.replace(/\{.+?\}/, '____')}</h2>
          {!p.immersion && kind !== 'check' && <p>{turn.answer}</p>}
        </>
      ) : (
        <>
          <button
            className="play"
            aria-label="Play German audio"
            onClick={() =>
              play(speech, voiceRate(p, l), notice, regionalMode ? regional[i][0] : undefined)
            }
          >
            <Volume2 size={32} />
          </button>
          {(repeat || graded || hint) && <h2 lang="de">{speech}</h2>}
        </>
      )}
      {!graded && (
        <>
          {choices.length ? (
            <div className="options">
              {choices.map((x) => (
                <button className="outline" key={x} onClick={() => check(x)}>
                  {x}
                </button>
              ))}
            </div>
          ) : (
            <form
              className="line"
              onSubmit={(e) => {
                e.preventDefault()
                check(value)
              }}
            >
              <input
                aria-label="Your answer"
                placeholder={grammar ? 'Missing word' : 'Type in German'}
                value={value}
                autoComplete="off"
                onChange={(e) => type(e.target.value)}
                spellCheck={false}
              />
              {repeat && (
                <MicButton
                  onText={(s, n) => {
                    type(s)
                    spoken(n)
                  }}
                />
              )}
              <button className="primary" disabled={!value.trim()}>
                Check
              </button>
            </form>
          )}
          {repeat ? (
            <small>
              Speech recognition checks words, not pronunciation. Your browser may process audio
              remotely.
            </small>
          ) : (
            <button
              className="link"
              onClick={() => {
                show(!hint)
                used(true)
              }}
            >
              {grammar ? 'Grammar hint' : hint ? 'Hide transcript' : 'Show transcript'}
            </button>
          )}
          {hint && grammar && <p>{lesson.tip}</p>}
          {hintUsed && <small>Hint used · This question won’t increase your score.</small>}
        </>
      )}
      {graded && (
        <>
          <div className={'example ' + (checked ? 'correct' : 'incorrect')} aria-live="polite">
            <strong>
              {repeat
                ? checked
                  ? 'Text matches'
                  : 'The text differs'
                : checked
                  ? 'Correct!'
                  : 'Correct answer · ' + answer}
            </strong>
            {!checked && <p>Your answer · {value}</p>}
            <p>
              {grammar
                ? lesson.tip
                : pair
                  ? pairs[i][4]
                  : mode === 'listen'
                    ? turn.meaning
                    : regionalMode
                      ? regional[i][2]
                      : turn.answer}
            </p>
            {grammar && <Speaker text={turn.reply} />}
            {pair && (
              <div className="wrap">
                {pairs[i].slice(0, 2).map((s, j) => (
                  <span className="line" key={s}>
                    <Speaker text={s} />
                    {s} · {pairs[i][j + 2]}
                  </span>
                ))}
              </div>
            )}
          </div>
          <button className="primary" onClick={next}>
            {i + 1 === round.length ? 'Finish' : 'Next'} <ArrowRight size={17} />
          </button>
        </>
      )}
    </section>
  )
}

function Repair({ item, finish }: { item: NonNullable<Task['repair']>; finish: Props['finish'] }) {
  const { l, update, today } = useApp()
  const [value, type] = useState(''),
    [graded, grade] = useState<boolean>()
  const turn = l.turns.find((t) => t.reply === item.fix || t.meaning === item.fix)
  const listen = item.skill === 'Listening'
  const grammar = item.skill === 'Grammar' && turn
  const model = listen && turn?.meaning === item.fix ? turn.ask : item.fix
  const target = grammar ? turn.target : item.fix
  const [usedHint, hint] = useState(false)
  function submit() {
    if (!value.trim() || graded !== undefined) return
    const ok = normal(value) === normal(target)
    grade(ok)
    update((v) => ({
      ...v,
      events: [
        ...v.events,
        {
          day: today,
          unit: l.id,
          skill: item.skill === 'Conversation' ? 'Grammar' : item.skill,
          ok: usedHint ? null : ok,
          problem: value,
          fix: item.fix,
        },
      ],
    }))
  }
  return (
    <div className="card exercise stack">
      <span className="caps">
        {item.skill} · {l.scene}
      </span>
      {grammar ? (
        <>
          <p>{turn.ask}</p>
          <h2>{turn.gap.replace(/\{.+?\}/, '____')}</h2>
          <p>Complete the reply. Your last answer was “{item.text}”.</p>
        </>
      ) : listen ? (
        <>
          <Speaker text={model} />
          <p>{model === target ? 'Write what you hear.' : 'Recall the English meaning.'}</p>
          <small>Your earlier answer · {item.text}</small>
        </>
      ) : (
        <>
          <p>
            {item.skill === 'Conversation'
              ? 'Correct your earlier sentence'
              : 'Recall the German phrase'}
          </p>
          <h2>{item.text}</h2>
        </>
      )}
      {graded === undefined ? (
        <>
          <form
            className="line"
            onSubmit={(e) => {
              e.preventDefault()
              submit()
            }}
          >
            <input
              aria-label="Your answer"
              value={value}
              onChange={(e) => type(e.target.value)}
              placeholder="Your answer"
              autoComplete="off"
            />
            <button className="primary" disabled={!value.trim()}>
              Check
            </button>
          </form>
          {usedHint ? (
            <div className="example">
              <p>{item.fix}</p>
              <Speaker text={model} />
            </div>
          ) : (
            <button className="link" onClick={() => hint(true)}>
              Show model answer
            </button>
          )}
        </>
      ) : (
        <>
          <div className="example">
            <strong>{graded ? 'Match!' : 'Model answer'}</strong>
            <p>{item.fix}</p>
            <Speaker text={model} />
          </div>
          <button
            className="primary"
            onClick={() =>
              finish(
                graded
                  ? 'You recalled the correction. Try saying it in a new context.'
                  : 'Compare your response with the model. Other phrasings may also be valid.',
              )
            }
          >
            Finish
          </button>
        </>
      )}
    </div>
  )
}
