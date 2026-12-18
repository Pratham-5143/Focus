import test from 'node:test'
import assert from 'node:assert/strict'
import { getCurrentStreak, getDailyStats, getLastSevenDays, getLocalDateKey } from './statistics.js'

function session(localDate, durationMinutes, hour = 12) {
  const [year, month, day] = localDate.split('-').map(Number)
  return {
    id: `${localDate}-${hour}-${durationMinutes}`,
    completedAt: new Date(year, month - 1, day, hour).toISOString(),
    durationSeconds: durationMinutes * 60,
  }
}

test('daily stats count focus records and sum different configured durations', () => {
  const now = new Date(2026, 11, 4, 16)
  const sessions = [
    session('2026-12-04', 25),
    session('2026-12-04', 30, 14),
    session('2026-12-03', 45),
  ]

  assert.deepEqual(getDailyStats(sessions, now), {
    completedSessions: 2,
    totalFocusMinutes: 55,
  })
})

test('streak counts each local calendar day once and keeps yesterday active', () => {
  const yesterday = new Date(2026, 11, 3, 10)
  assert.equal(getCurrentStreak([
    session('2026-12-01', 25),
    session('2026-12-02', 25),
    session('2026-12-03', 25),
    session('2026-12-03', 30, 14),
  ], yesterday), 3)

  assert.equal(getCurrentStreak([
    session('2026-12-01', 25),
    session('2026-12-03', 25),
  ], new Date(2026, 11, 4, 10)), 1)
})

test('streak handles month and year boundaries and a missed day', () => {
  assert.equal(getCurrentStreak([
    session('2025-12-31', 25),
    session('2026-01-01', 25),
    session('2026-01-02', 25),
  ], new Date(2026, 0, 2, 10)), 3)

  assert.equal(getCurrentStreak([
    session('2026-01-01', 25),
  ], new Date(2026, 0, 3, 10)), 0)
})

test('seven-day chart includes zero days and highlights today', () => {
  const days = getLastSevenDays([
    session('2026-12-02', 25),
    session('2026-12-04', 30),
  ], new Date(2026, 11, 4, 10))

  assert.equal(days.length, 7)
  assert.deepEqual(days.map(({ minutes }) => minutes), [0, 0, 0, 0, 25, 0, 30])
  assert.deepEqual(days.filter(({ isToday }) => isToday).map(({ key }) => key), ['2026-12-04'])
})

test('date keys use local calendar components', () => {
  assert.equal(getLocalDateKey(new Date(2026, 0, 1, 0)), '2026-01-01')
})
