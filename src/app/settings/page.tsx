'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, Sun, Moon, Monitor, Target, LogOut, Info } from 'lucide-react'

type Theme = 'light' | 'dark' | 'system'
type DailyGoal = 5 | 10 | 20 | 50

const DAILY_GOALS: DailyGoal[] = [5, 10, 20, 50]

export default function SettingsPage() {
  const [theme, setTheme] = useState<Theme>('system')
  const [dailyGoal, setDailyGoal] = useState<DailyGoal>(10)

  useEffect(() => {
    const saved = localStorage.getItem('learny-theme') as Theme | null
    if (saved) setTheme(saved)
    const goal = localStorage.getItem('learny-daily-goal')
    if (goal) setDailyGoal(Number(goal) as DailyGoal)
  }, [])

  function applyTheme(t: Theme) {
    setTheme(t)
    localStorage.setItem('learny-theme', t)
    const root = document.documentElement
    if (t === 'dark') {
      root.setAttribute('data-theme', 'dark')
    } else if (t === 'light') {
      root.removeAttribute('data-theme')
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      prefersDark ? root.setAttribute('data-theme', 'dark') : root.removeAttribute('data-theme')
    }
  }

  function applyGoal(g: DailyGoal) {
    setDailyGoal(g)
    localStorage.setItem('learny-daily-goal', String(g))
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)', position: 'relative', zIndex: 1 }}>
      {/* Header */}
      <header
        style={{
          background: 'rgba(255,255,255,0.72)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid var(--border-color)',
          position: 'sticky',
          top: 0,
          zIndex: 50,
        }}
      >
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center gap-3">
          <Link
            href="/feed"
            className="flex items-center justify-center w-8 h-8 rounded-full transition-colors"
            style={{ color: 'var(--text-secondary)' }}
          >
            <ArrowLeft size={18} />
          </Link>
          <h1 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
            Settings
          </h1>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-4">

        {/* Appearance */}
        <section
          className="rounded-2xl overflow-hidden"
          style={{ background: 'var(--surface)', boxShadow: 'var(--shadow-1)', border: '1px solid var(--border-color)' }}
        >
          <div className="px-4 pt-4 pb-2">
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--text-tertiary)' }}>
              Appearance
            </p>
          </div>
          <div className="px-4 pb-4">
            <div
              className="flex rounded-xl p-1 gap-1"
              style={{ background: 'var(--surface-2)' }}
            >
              {([
                { value: 'light', icon: Sun, label: 'Light' },
                { value: 'system', icon: Monitor, label: 'System' },
                { value: 'dark', icon: Moon, label: 'Dark' },
              ] as { value: Theme; icon: typeof Sun; label: string }[]).map(({ value, icon: Icon, label }) => (
                <button
                  key={value}
                  onClick={() => applyTheme(value)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-all"
                  style={
                    theme === value
                      ? { background: 'var(--surface)', color: 'var(--text-primary)', boxShadow: 'var(--shadow-1)' }
                      : { color: 'var(--text-secondary)' }
                  }
                >
                  <Icon size={13} />
                  {label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Learning */}
        <section
          className="rounded-2xl overflow-hidden"
          style={{ background: 'var(--surface)', boxShadow: 'var(--shadow-1)', border: '1px solid var(--border-color)' }}
        >
          <div className="px-4 pt-4 pb-2">
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--text-tertiary)' }}>
              Learning
            </p>
          </div>
          <div className="px-4 pb-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target size={15} style={{ color: 'var(--brand)' }} />
                <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                  Daily goal
                </span>
              </div>
              <span className="text-sm font-semibold" style={{ color: 'var(--brand)' }}>
                {dailyGoal} cards
              </span>
            </div>
            <div
              className="flex rounded-xl p-1 gap-1"
              style={{ background: 'var(--surface-2)' }}
            >
              {DAILY_GOALS.map((g) => (
                <button
                  key={g}
                  onClick={() => applyGoal(g)}
                  className="flex-1 py-2 rounded-lg text-xs font-medium transition-all"
                  style={
                    dailyGoal === g
                      ? { background: 'var(--surface)', color: 'var(--text-primary)', boxShadow: 'var(--shadow-1)' }
                      : { color: 'var(--text-secondary)' }
                  }
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Account */}
        <section
          className="rounded-2xl overflow-hidden"
          style={{ background: 'var(--surface)', boxShadow: 'var(--shadow-1)', border: '1px solid var(--border-color)' }}
        >
          <div className="px-4 pt-4 pb-2">
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--text-tertiary)' }}>
              Account
            </p>
          </div>
          <div
            className="mx-4 mb-4 flex items-center justify-between py-3 px-4 rounded-xl cursor-pointer transition-colors"
            style={{ background: 'var(--surface-2)' }}
          >
            <div className="flex items-center gap-3">
              <LogOut size={15} style={{ color: 'var(--coral)' }} />
              <span className="text-sm font-medium" style={{ color: 'var(--coral)' }}>
                Sign out
              </span>
            </div>
          </div>
        </section>

        {/* About */}
        <section
          className="rounded-2xl overflow-hidden"
          style={{ background: 'var(--surface)', boxShadow: 'var(--shadow-1)', border: '1px solid var(--border-color)' }}
        >
          <div className="px-4 pt-4 pb-2">
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--text-tertiary)' }}>
              About
            </p>
          </div>
          <div className="px-4 pb-4 flex items-start gap-2">
            <Info size={14} style={{ color: 'var(--text-tertiary)', marginTop: 2, flexShrink: 0 }} />
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Learny v0.1 · Phase 1
            </p>
          </div>
        </section>

      </div>
    </div>
  )
}
