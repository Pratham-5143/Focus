import test from 'node:test'
import assert from 'node:assert/strict'
import { DEFAULT_SETTINGS, loadSessions, loadSettings } from './storage.js'

function installStorage(values) {
  const previousWindow = globalThis.window
  globalThis.window = {
    localStorage: {
      getItem(key) {
        return Object.hasOwn(values, key) ? values[key] : null
      },
    },
  }
  return () => {
    if (previousWindow === undefined) delete globalThis.window
    else globalThis.window = previousWindow
  }
}

test('settings fall back safely for malformed data and clamp invalid values to defaults', () => {
  const restore = installStorage({
    'focus.settings.v1': 'null',
    'focus.sessions.v1': '{bad json',
  })
  try {
    assert.deepEqual(loadSettings(), DEFAULT_SETTINGS)
    assert.deepEqual(loadSessions(), [])
  } finally {
    restore()
  }
})

test('settings validate duration bounds and accept only supported themes', () => {
  const restore = installStorage({
    'focus.settings.v1': JSON.stringify({
      focusMinutes: 121,
      breakMinutes: 0,
      autoStart: true,
      soundEnabled: false,
      theme: 'neon',
    }),
  })
  try {
    assert.deepEqual(loadSettings(), {
      ...DEFAULT_SETTINGS,
      autoStart: true,
      soundEnabled: false,
    })
  } finally {
    restore()
  }
})
