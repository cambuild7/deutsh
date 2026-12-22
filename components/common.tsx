import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { Bookmark, Mic, Square, Volume2, X, Check, LoaderCircle } from 'lucide-react'
import type { Profile } from '@/lib/learning'
import type { Lesson } from '@/lib/curriculum'
import audioBank from '@/lib/audio.json'

export const pages = ['Today', 'Conversation', 'Lessons', 'Vocabulary', 'Grammar', 'Progress'] as const
export type Page = (typeof pages)[number]
export type Panel = 'Settings' | 'Profile' | 'Backup'
export type Task = {
  kind:
    | 'cards'
    | 'grammar'
    | 'listen'
    | 'chat'
    | 'check'
    | 'repeat'
    | 'dictation'
    | 'pairs'
    | 'regional'
    | 'repair'
  l: Lesson
  step?: number
  ids?: number[]
  repair?: { skill: import('@/lib/learning').Skill; fix: string; text: string }
}
export const tasks = ['cards', 'grammar', 'listen', 'chat'] as const
export type State = {
  p: Profile
  update: (v: Partial<Profile> | ((prev: Profile) => Profile)) => void
  go: (page: Page) => void
  open: (panel: Panel) => void
  start: (task: Task) => void
  notice: (s: string) => void
  active: boolean
  auth: (s: boolean) => void
  today: string
  l: Lesson
}
export const App = createContext<State>(null!)
export const useApp = () => useContext(App)
export const num = (n: number) => String(n).padStart(2, '0')
export function percent(n: number | null) {
  return n === null ? '—' : n + '%'
}
export function duration(s: number) {
  return s >= 60 ? Math.floor(s / 60) + ' min' : Math.floor(s) + ' sec'
}
export function Dialog({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: React.ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="sheet">
        <div className="between">
          <h2>{title}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function Save({ id }: { id: number }) {
  const { p, update, notice } = useApp(),
    saved = p.saved.includes(id)
  const label = saved ? 'Remove bookmark' : 'Save to vocabulary'
  return (
    <button
      className="icon"
      title={label}
      aria-label={label}
      aria-pressed={saved}
      onClick={() => {
        update({ saved: saved ? p.saved.filter((n) => n !== id) : [...p.saved, id] })
        notice(saved ? 'Removed from saved phrases' : 'Saved to Vocabulary')
      }}
    >
      <Bookmark fill={saved ? 'currentColor' : 'none'} size={21} />
    </button>
  )
}
let player: HTMLAudioElement | undefined
export function stopAudio() {
  player?.pause()
  player = undefined
  window.speechSynthesis?.cancel()
}
export function voiceRate(p: Profile, l: Lesson) {
  return p.rate || { A1: 0.85, A2: 0.95, B1: 1, B2: 1.05 }[l.level]
}
export function play(
  text: string,
  rate: number,
  notice: State['notice'],
  locale = 'de-DE',
  done = () => {},
) {
  stopAudio()
  const synth = () => {
    if (!window.speechSynthesis) {
      notice('Speech is unavailable. Use the written version.')
      done()
      return
    }
    const voice = new SpeechSynthesisUtterance(text)
    voice.lang = locale
    voice.rate = rate
    const voices = speechSynthesis.getVoices()
    const native = voices.find((v) => v.lang === locale)
    if (native) voice.voice = native
    else if (locale !== 'de-DE') {
      notice('No matching regional voice installed. Playing standard German if available.')
      voice.lang = 'de-DE'
    }
    voice.onend = done
    voice.onerror = (e) => {
      if (!['canceled', 'interrupted'].includes(e.error))
        notice('No speech service. Use the written version.')
      done()
    }
    speechSynthesis.speak(voice)
  }
  const i = audioBank.indexOf(text)
  if (i < 0 || locale !== 'de-DE') {
    synth()
    return
  }
  const audio = new Audio('/audio/' + i + '.mp3')
  player = audio
  audio.playbackRate = rate
  audio.onended = done
  audio.play().catch(() => {
    if (audio === player) synth()
  })
}
export function Speaker({ text, locale, label }: { text: string; locale?: string; label?: string }) {
  const { p, l, notice } = useApp()
  return (
    <button
      aria-label={label || 'Listen to ' + text}
      className="icon speaker"
      title="Listen"
      onClick={() => play(text, voiceRate(p, l), notice, locale)}
    >
      <Volume2 size={20} />
    </button>
  )
}
type Dictation = {
  lang: string
  interimResults: boolean
  onresult: (e: { results: { transcript: string }[][] }) => void
  onend: () => void
  onerror: () => void
  start: () => void
  abort: () => void
  stop: () => void
}
export function MicButton({ onText }: { onText: (text: string, s: number) => void }) {
  const { notice } = useApp(),
    [recording, set] = useState(false),
    ref = useRef<Dictation | null>(null)
  useEffect(
    () => () => {
      if (ref.current) {
        ref.current.onerror = () => {}
        ref.current.abort()
      }
    },
    [],
  )
  function record() {
    if (recording) {
      ref.current?.stop()
      return
    }
    const w = window as typeof window & {
      SpeechRecognition?: new () => Dictation
      webkitSpeechRecognition?: new () => Dictation
    }
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition
    const fail = () => {
      set(false)
      notice('Microphone unavailable. Type your answer or check speech permissions.')
    }
    if (!Rec) {
      fail()
      return
    }
    stopAudio()
    try {
      const r = (ref.current = new Rec()),
        now = Date.now()
      r.lang = 'de-DE'
      r.interimResults = false
      r.onresult = (e) => onText(e.results[0][0].transcript, Math.min(60, (Date.now() - now) / 1000))
      r.onerror = fail
      r.onend = () => set(false)
      r.start()
      set(true)
    } catch {
      fail()
    }
  }
  return (
    <button
      type="button"
      title={recording ? 'Stop' : 'Speak German'}
      aria-label={recording ? 'Stop' : 'Speak German'}
      className={'mic icon ' + (recording ? 'recording' : '')}
      onClick={record}
    >
      {recording ? <Square size={18} /> : <Mic size={22} />}
    </button>
  )
}
export function CheckIcon({ ok }: { ok: boolean }) {
  return ok ? <Check size={18} /> : <X size={18} />
}
export function Spinner() {
  return <LoaderCircle className="spin" aria-label="Loading" size={18} />
}
