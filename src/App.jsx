import { useEffect, useRef, useState } from 'react'
import { Check, X } from 'lucide-react'
import ActivityChart from './components/ActivityChart.jsx'
import DailyStats from './components/DailyStats.jsx'
import Footer from './components/Footer.jsx'
import Header from './components/Header.jsx'
import SessionHistory from './components/SessionHistory.jsx'
import Settings from './components/Settings.jsx'
import Timer from './components/Timer.jsx'
import usePomodoro from './hooks/usePomodoro.js'
import { playCompletionTone, unlockAudio } from './utils/audio.js'
import { getCurrentStreak, getDailyStats, getLastSevenDays, getLocalDateKey } from './utils/statistics.js'
import { loadSessions, loadSettings, saveSessions, saveSettings } from './utils/storage.js'
import './App.css'

function createSessionId() {
  return window.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export default function App() {
  const [settings, setSettings] = useState(loadSettings)
  const [sessions, setSessions] = useState(loadSessions)
  const [toast, setToast] = useState('')
  const [storageWarning, setStorageWarning] = useState(false)
  const [todayKey, setTodayKey] = useState(() => getLocalDateKey(new Date()))
  const settingsValueRef = useRef(settings)
  const toastTimeoutRef = useRef(null)

  function showToast(message) {
    setToast(message)
    window.clearTimeout(toastTimeoutRef.current)
    toastTimeoutRef.current = window.setTimeout(() => setToast(''), 4500)
  }

  function handleComplete(completedMode, durationSeconds) {
    if (completedMode === 'focus') {
      const session = {
        id: createSessionId(),
        completedAt: new Date().toISOString(),
        durationSeconds,
      }
      const next = [session, ...sessions]
      setSessions(next)
      setStorageWarning(!saveSessions(next))
      showToast('Focus session complete. Take a moment to reset.')
    } else {
      showToast('Break complete. You’re ready for another focus session.')
    }

    if (settingsValueRef.current.soundEnabled) void playCompletionTone()
  }

  const timer = usePomodoro(settings, handleComplete)
  settingsValueRef.current = settings
  const isLocked = timer.status !== 'idle'
  const todayStats = getDailyStats(sessions, new Date())
  const streak = getCurrentStreak(sessions, new Date())
  const activityDays = getLastSevenDays(sessions, new Date())
  const [year, month, day] = todayKey.split('-').map(Number)
  const localToday = new Date(year, month - 1, day)

  function updateSettings(nextSettings) {
    setSettings(nextSettings)
    setStorageWarning(!saveSettings(nextSettings))
  }

  async function startTimer() {
    if (settings.soundEnabled) await unlockAudio()
    timer.start()
  }

  function toggleTheme() {
    const next = { ...settings, theme: settings.theme === 'light' ? 'dark' : 'light' }
    updateSettings(next)
  }

  function clearHistory() {
    if (!window.confirm('Clear all completed focus sessions? This also resets your study statistics and streak.')) return
    setSessions([])
    setStorageWarning(!saveSessions([]))
  }

  function openSettings() {
    document.getElementById('settings')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    window.setTimeout(() => document.querySelector('#settings input')?.focus(), 350)
  }

  useEffect(() => {
    const title = timer.status === 'running'
      ? `${String(Math.floor(timer.remainingSeconds / 60)).padStart(2, '0')}:${String(timer.remainingSeconds % 60).padStart(2, '0')} — ${timer.mode === 'focus' ? 'Focus' : 'Break'}`
      : 'Focus — Study Smarter'
    document.title = title
    return () => { document.title = 'Focus — Study Smarter' }
  }, [timer.mode, timer.remainingSeconds, timer.status])

  useEffect(() => {
    const midnightCheck = window.setInterval(() => {
      const nextKey = getLocalDateKey(new Date())
      setTodayKey((current) => current === nextKey ? current : nextKey)
    }, 60_000)
    return () => window.clearInterval(midnightCheck)
  }, [todayKey])

  useEffect(() => () => window.clearTimeout(toastTimeoutRef.current), [])

  return (
    <div className={`app-shell theme-${settings.theme}`} id="top">
      <div className="page-wrap">
        <Header theme={settings.theme} onToggleTheme={toggleTheme} onOpenSettings={openSettings} />
        <main>
          <section className="welcome-row">
            <div>
              <p className="welcome-kicker">A calmer way to get things done</p>
              <h1>Focus better.<br /><span>Study smarter.</span></h1>
              <p className="welcome-copy">Create a little space for what matters. Your next good session starts here.</p>
            </div>
            <div className="date-pill"><span className="date-sparkle">✳</span>{new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(localToday)}</div>
          </section>

          <div className="primary-grid">
            <Timer
              mode={timer.mode}
              status={timer.status}
              remainingSeconds={timer.remainingSeconds}
              totalSeconds={timer.totalSeconds}
              onSelectMode={timer.selectMode}
              onStart={startTimer}
              onPause={timer.pause}
              onReset={timer.reset}
            />
            <DailyStats stats={todayStats} streak={streak} />
          </div>

          <div className="lower-grid">
            <ActivityChart days={activityDays} />
            <SessionHistory sessions={sessions} onClear={clearHistory} />
          </div>
          <Settings
            settings={settings}
            locked={isLocked}
            onSave={updateSettings}
            onTestSound={() => { void playCompletionTone() }}
          />
          {storageWarning && <p className="storage-warning" role="status">Browser storage is unavailable. Your changes may not remain after refresh.</p>}
        </main>
        <Footer />
      </div>
      {toast && (
        <div className="toast" role="status">
          <span className="toast-check"><Check size={16} /></span>
          <span>{toast}</span>
          <button type="button" onClick={() => setToast('')} aria-label="Dismiss notification"><X size={16} /></button>
        </div>
      )}
    </div>
  )
}
