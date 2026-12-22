import { useState } from 'react'
import { ArrowRight, Check, Download, LockKeyhole, Sun, Moon, Monitor } from 'lucide-react'
import { Dialog, type Panel, useApp } from './common'
import { interests } from '@/lib/curriculum'
import { sign } from '@/lib/sign'
import { backup, restore } from '@/lib/storage'
export function Speed() {
  const { p, update } = useApp()
  return (
    <select
      aria-label="Playback speed"
      value={p.rate}
      onChange={(e) => update({ rate: Number(e.target.value) })}
    >
      {[0, 0.65, 0.8, 0.9, 1, 1.1, 1.25].map((n) => (
        <option value={n} key={n}>
          {n ? n + '×' : 'Auto speed'}
        </option>
      ))}
    </select>
  )
}
export function Settings({ panel, close }: { panel: Panel; close: () => void }) {
  const { p, update, active, auth, open } = useApp()
  const [key, setKey] = useState(''),
    [error, message] = useState(''),
    [busy, wait] = useState(false)
  const [file, select] = useState<File>()
  async function login() {
    wait(true)
    message('')
    try {
      const body = active ? { logout: true } : { key: await sign(key) }
      const res = await fetch('/api/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (!res.ok) {
        message(
          res.status === 429
            ? 'Too many attempts. Try again in one minute.'
            : 'Invalid key. Check the key and your device clock.',
        )
        return
      }
      auth(!active)
      setKey('')
    } catch {
      message('Sign-in failed. Check your key and use a current browser over HTTPS.')
    } finally {
      wait(false)
    }
  }
  async function transfer(importing: boolean) {
    wait(true)
    try {
      if (importing && file) {
        const data = await restore(file, key)
        if (confirm('Replace progress on this device with the backup?')) {
          update(data)
          close()
        }
      } else {
        const url = URL.createObjectURL(await backup(p, key))
        const a = document.createElement('a')
        a.download = 'Deutsch-backup.bin'
        a.href = url
        a.click()
        setTimeout(() => URL.revokeObjectURL(url), 30000)
        message('Backup created. Keep your passphrase safe.')
      }
    } catch {
      message('Check your passphrase and backup file. Use at least 10 characters.')
    } finally {
      wait(false)
    }
  }
  return (
    <Dialog close={close} title={panel}>
      <div className="stack">
        {panel === 'Settings' ? (
          <>
            <h3>Appearance</h3>
            <div className="tabs">
              {(['light', 'dark', 'system'] as const).map((v, i) => {
                const Icon = [Sun, Moon, Monitor][i]
                return (
                  <button key={v} aria-pressed={p.theme === v} onClick={() => update({ theme: v })}>
                    <Icon size={18} />
                    {v}
                  </button>
                )
              })}
            </div>
            <label className="between">
              Playback speed <Speed />
            </label>
            <label className="between">
              Speak tutor replies
              <input type="checkbox" checked={p.auto} onChange={() => update({ auto: !p.auto })} />
            </label>
            <label className="between">
              Intensive immersion
              <input
                type="checkbox"
                checked={p.immersion}
                onChange={() => update({ immersion: !p.immersion })}
              />
            </label>
            <p>
              Immersion hides English hints and shifts study time to conversation. Auto speed increases
              as you progress.
            </p>
            <button className="outline" onClick={() => open('Profile')}>
              Profile & tutor access <ArrowRight size={18} />
            </button>
          </>
        ) : panel === 'Backup' ? (
          <>
            <p>
              Progress lives in this browser. Export an encrypted copy before clearing site data or
              moving to another device. You’ll need the same passphrase to restore it.
            </p>
            <input
              type="password"
              placeholder="Backup passphrase (10+ characters)"
              aria-label="Backup passphrase"
              value={key}
              onChange={(e) => setKey(e.target.value)}
            />
            <button
              disabled={busy || key.length < 10}
              className="primary"
              onClick={() => transfer(false)}
            >
              <Download size={18} /> Export backup
            </button>
            <label>
              Restore a backup
              <input type="file" accept=".bin" onChange={(e) => select(e.target.files?.[0])} />
            </label>
            <button disabled={busy || !file || !key} className="outline" onClick={() => transfer(true)}>
              Restore progress
            </button>
          </>
        ) : (
          <>
            <h3>
              <LockKeyhole size={18} /> AI tutor access
            </h3>
            <p>
              {active
                ? 'Signed in. The AI tutor receives your recent conversation and up to three difficult phrases.'
                : 'Guided practice works without sign-in. Use your private access key to enable the free AI tutor. The free provider may retain messages and transcripts for training. Use fictional details and avoid private information.'}
            </p>
            <form
              className="line"
              onSubmit={(e) => {
                e.preventDefault()
                login()
              }}
            >
              {!active && (
                <input
                  type="password"
                  autoComplete="off"
                  placeholder="Tutor access key"
                  aria-label="Tutor access key"
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                />
              )}
              <button className="primary" disabled={busy}>
                {active ? 'Sign out' : 'Sign in'}
              </button>
            </form>
            <label>
              First name
              <input
                maxLength={36}
                value={p.name}
                placeholder="Optional"
                onChange={(e) => update({ name: e.target.value })}
              />
            </label>
            <h3>Interests</h3>
            <div className="chips">
              {interests.map((t) => (
                <button
                  key={t}
                  aria-pressed={p.topics.includes(t)}
                  onClick={() =>
                    update({
                      topics: p.topics.includes(t) ? p.topics.filter((i) => i !== t) : [...p.topics, t],
                    })
                  }
                >
                  {p.topics.includes(t) && <Check size={14} />}
                  {t}
                </button>
              ))}
            </div>
            <button className="outline" onClick={() => open('Backup')}>
              Back up or restore progress <ArrowRight size={17} />
            </button>
          </>
        )}
        {error && <p role="status">{error}</p>}
      </div>
    </Dialog>
  )
}
