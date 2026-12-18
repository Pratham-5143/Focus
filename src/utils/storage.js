export const DEFAULT_SETTINGS = {
  focusMinutes: 25,
  breakMinutes: 5,
  autoStart: false,
  soundEnabled: true,
  theme: 'light',
}

const SETTINGS_KEY = 'focus.settings.v1'
const SESSIONS_KEY = 'focus.sessions.v1'

function readJson(key, fallback) {
  try {
    const stored = window.localStorage.getItem(key)
    return stored ? JSON.parse(stored) : fallback
  } catch (error) {
    console.warn(`Could not read ${key} from local storage.`, error)
    return fallback
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (error) {
    console.warn(`Could not save ${key} to local storage.`, error)
    return false
  }
}

export function loadSettings() {
  const value = readJson(SETTINGS_KEY, {})
  const stored = value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  return {
    focusMinutes:
      Number.isInteger(stored.focusMinutes) &&
      stored.focusMinutes >= 1 &&
      stored.focusMinutes <= 120
        ? stored.focusMinutes
        : DEFAULT_SETTINGS.focusMinutes,
    breakMinutes:
      Number.isInteger(stored.breakMinutes) &&
      stored.breakMinutes >= 1 &&
      stored.breakMinutes <= 60
        ? stored.breakMinutes
        : DEFAULT_SETTINGS.breakMinutes,
    autoStart:
      typeof stored.autoStart === 'boolean'
        ? stored.autoStart
        : DEFAULT_SETTINGS.autoStart,
    soundEnabled:
      typeof stored.soundEnabled === 'boolean'
        ? stored.soundEnabled
        : DEFAULT_SETTINGS.soundEnabled,
    theme: stored.theme === 'dark' ? 'dark' : 'light',
  }
}

export function saveSettings(settings) {
  return writeJson(SETTINGS_KEY, settings)
}

export function loadSessions() {
  const stored = readJson(SESSIONS_KEY, [])
  if (!Array.isArray(stored)) return []

  return stored.filter(
    (session) =>
      session &&
      typeof session.id === 'string' &&
      Number.isFinite(Date.parse(session.completedAt)) &&
      Number.isInteger(session.durationSeconds) &&
      session.durationSeconds > 0,
  )
}

export function saveSessions(sessions) {
  return writeJson(SESSIONS_KEY, sessions)
}
