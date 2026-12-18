export function getLocalDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getPreviousDate(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1)
}

function getSessionDateKey(session) {
  return getLocalDateKey(new Date(session.completedAt))
}

export function getDailyStats(sessions, date = new Date()) {
  const todayKey = getLocalDateKey(date)
  const todaySessions = sessions.filter(
    (session) => getSessionDateKey(session) === todayKey,
  )
  const totalSeconds = todaySessions.reduce(
    (total, session) => total + session.durationSeconds,
    0,
  )

  return {
    completedSessions: todaySessions.length,
    totalFocusMinutes: Math.round(totalSeconds / 60),
  }
}

export function getCurrentStreak(sessions, date = new Date()) {
  const qualifyingDays = new Set(sessions.map(getSessionDateKey))
  const todayKey = getLocalDateKey(date)
  const yesterdayKey = getLocalDateKey(getPreviousDate(date))

  let cursor =
    qualifyingDays.has(todayKey) ? date : qualifyingDays.has(yesterdayKey) ? getPreviousDate(date) : null
  if (!cursor) return 0

  let streak = 0
  while (qualifyingDays.has(getLocalDateKey(cursor))) {
    streak += 1
    cursor = getPreviousDate(cursor)
  }
  return streak
}

export function getLastSevenDays(sessions, date = new Date()) {
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(date.getFullYear(), date.getMonth(), date.getDate() - (6 - index))
    const key = getLocalDateKey(day)
    const totalSeconds = sessions
      .filter((session) => getSessionDateKey(session) === key)
      .reduce((total, session) => total + session.durationSeconds, 0)

    return {
      key,
      label: new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(day),
      minutes: Math.round(totalSeconds / 60),
      isToday: index === 6,
    }
  })
}
