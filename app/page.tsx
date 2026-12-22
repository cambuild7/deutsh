'use client'
import { useEffect, useState, useRef } from 'react'
import { Menu, Settings as Gear, UserRound, X } from 'lucide-react'
import { fresh, recommend, day } from '@/lib/learning'
import { read, save } from '@/lib/storage'
import { App, pages, type Page, type Panel, type Task, type State, stopAudio } from '@/components/common'
import { Today } from '@/components/Today'
import { Library, Words, Progress } from '@/components/Library'
import { Practice } from '@/components/Practice'
import { Settings } from '@/components/Settings'
export default function Home() {
  const [p, set] = useState(fresh),
    [ready, loaded] = useState(false),
    [active, auth] = useState(false),
    [page, setPage] = useState<Page>('Today')
  const [panel, open] = useState<Panel>(),
    [menu, toggle] = useState(false),
    [task, change] = useState<Task>(),
    [msg, notice] = useState(''),
    [today, date] = useState(day)
  const safe = useRef(true)
  const update: State['update'] = (v) =>
    set((prev) => (typeof v === 'function' ? v(prev) : { ...prev, ...v }))
  useEffect(() => {
    async function load() {
      try {
        set(await read())
      } catch {
        safe.current = false
        notice('Device storage is unavailable. Export a backup before leaving.')
      }
      loaded(true)
    }
    function route() {
      setPage(pages.find((x) => x.toLowerCase() === location.hash.slice(1)) ?? 'Today')
      change(undefined)
      open(undefined)
      toggle(false)
      window.scrollTo(0, 0)
      stopAudio()
    }
    void load()
    route()
    fetch('/api/session')
      .then((r) => r.json())
      .then((s) => auth(s.active))
      .catch(() => {})
    const timer = setInterval(() => date(day()), 30000)
    addEventListener('hashchange', route)
    return () => {
      removeEventListener('hashchange', route)
      clearInterval(timer)
    }
  }, [])
  useEffect(() => {
    if (!ready || !safe.current) return
    void save(p).catch(() => notice('Could not save changes. Export a backup in Profile.'))
  }, [ready, p])
  useEffect(() => {
    const system = matchMedia('(prefers-color-scheme: dark)')
    const theme = () => {
      document.documentElement.dataset.theme =
        p.theme === 'system' ? (system.matches ? 'dark' : 'light') : p.theme
    }
    theme()
    system.addEventListener('change', theme)
    return () => system.removeEventListener('change', theme)
  }, [p.theme])
  useEffect(() => {
    if (!msg) return
    const timer = setTimeout(() => notice(''), 4300)
    return () => clearTimeout(timer)
  }, [msg])
  useEffect(() => {
    if (!task) return
    let previous = Date.now(),
      last = previous
    const active = () => {
      last = Date.now()
    }
    const tick = () => {
      const now = Date.now(),
        seconds = (Math.min(now, last + 90000) - previous) / 1000
      previous = now
      if (!document.hidden && seconds > 0 && seconds < 12)
        set((v) => ({ ...v, time: { ...v.time, [day()]: (v.time[day()] ?? 0) + seconds } }))
    }
    const timer = setInterval(tick, 10000)
    window.addEventListener('pointerdown', active)
    window.addEventListener('keydown', active)
    window.addEventListener('pagehide', tick)
    return () => {
      clearInterval(timer)
      window.removeEventListener('pointerdown', active)
      window.removeEventListener('keydown', active)
      window.removeEventListener('pagehide', tick)
      tick()
      stopAudio()
    }
  }, [task])
  function go(q: Page) {
    location.hash = q.toLowerCase()
    setPage(q)
    change(undefined)
    toggle(false)
    open(undefined)
    window.scrollTo(0, 0)
  }
  function start(t: Task) {
    change(t)
    open(undefined)
    toggle(false)
    window.scrollTo(0, 0)
  }
  const l = recommend(p)
  const ctx = { p, update, go, open, start, active, auth, notice, l: task?.l ?? l, today }
  return (
    <App.Provider value={ctx}>
      <header inert={!ready}>
        <div className="bar">
          <button className="brand" onClick={() => go('Today')}>
            <span />
            Deutsch
          </button>
          <nav className={menu ? 'expanded' : ''}>
            {pages.map((q) => (
              <a
                aria-current={page === q ? 'page' : undefined}
                key={q}
                href={'#' + q.toLowerCase()}
                onClick={(e) => {
                  e.preventDefault()
                  go(q)
                }}
              >
                {q}
              </a>
            ))}
          </nav>
          <div className="tools">
            <button
              className="icon"
              title="Settings"
              aria-label="Settings"
              onClick={() => open('Settings')}
            >
              <Gear size={21} />
            </button>
            <button
              className="avatar"
              title="Profile"
              aria-label="Profile"
              onClick={() => open('Profile')}
            >
              {p.name ? p.name.trim().slice(0, 1).toUpperCase() : <UserRound size={21} />}
              <i />
            </button>
            <button
              className="icon menu"
              aria-label="Menu"
              aria-expanded={menu}
              onClick={() => toggle(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main>
        {!ready ? (
          <div className="loading">Deutsch</div>
        ) : task ? (
          <Practice
            key={task.kind + '-' + task.l.id + '-' + task.step}
            task={task}
            close={() => {
              change(undefined)
              window.scrollTo(0, 0)
            }}
          />
        ) : page === 'Today' ? (
          <Today />
        ) : page === 'Progress' ? (
          <Progress />
        ) : page === 'Vocabulary' ? (
          <Words />
        ) : (
          <Library key={page} page={page} />
        )}
      </main>
      {panel && <Settings key={panel} panel={panel} close={() => open(undefined)} />}
      {msg && (
        <div role="status" className="toast">
          {msg}
        </div>
      )}
    </App.Provider>
  )
}
