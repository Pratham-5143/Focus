import { useEffect, useState } from 'react'
import { Bell, RotateCcw, Volume2 } from 'lucide-react'

const DEFAULTS = { focusMinutes: 25, breakMinutes: 5, autoStart: false, soundEnabled: true }

export default function Settings({ settings, locked, onSave, onTestSound }) {
  const [draft, setDraft] = useState(settings)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setDraft(settings)
    setError('')
  }, [settings])

  function updateDraft(key, value) {
    setSaved(false)
    setDraft((current) => ({ ...current, [key]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const focusMinutes = Number(draft.focusMinutes)
    const breakMinutes = Number(draft.breakMinutes)

    if (!Number.isInteger(focusMinutes) || focusMinutes < 1 || focusMinutes > 120) {
      setError('Focus time must be a whole number from 1 to 120 minutes.')
      return
    }
    if (!Number.isInteger(breakMinutes) || breakMinutes < 1 || breakMinutes > 60) {
      setError('Break time must be a whole number from 1 to 60 minutes.')
      return
    }

    onSave({ ...settings, ...draft, focusMinutes, breakMinutes })
    setError('')
    setSaved(true)
  }

  function restoreDefaults() {
    const restored = { ...settings, ...DEFAULTS }
    setDraft(restored)
    onSave(restored)
    setError('')
    setSaved(true)
  }

  return (
    <section className="panel settings-panel" id="settings" aria-labelledby="settings-heading">
      <div className="panel-heading">
        <div className="panel-title-icon warm"><Bell size={18} /></div>
        <div><p className="eyebrow">MAKE IT YOURS</p><h2 id="settings-heading">Timer settings</h2></div>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="duration-fields">
          <label className="field-label">Focus session <span>minutes</span>
            <input type="number" min="1" max="120" step="1" value={draft.focusMinutes} onChange={(event) => updateDraft('focusMinutes', event.target.value)} disabled={locked} />
          </label>
          <label className="field-label">Break session <span>minutes</span>
            <input type="number" min="1" max="60" step="1" value={draft.breakMinutes} onChange={(event) => updateDraft('breakMinutes', event.target.value)} disabled={locked} />
          </label>
        </div>
        <div className="setting-options">
          <label className="switch-row">
            <span className="option-icon"><RotateCcw size={17} /></span>
            <span className="option-copy"><strong>Auto-start next session</strong><small>Move straight into the next interval</small></span>
            <input type="checkbox" checked={Boolean(draft.autoStart)} onChange={(event) => updateDraft('autoStart', event.target.checked)} disabled={locked} />
          </label>
          <label className="switch-row">
            <span className="option-icon"><Volume2 size={17} /></span>
            <span className="option-copy"><strong>Completion sound</strong><small>A gentle tone when a session ends</small></span>
            <input type="checkbox" checked={Boolean(draft.soundEnabled)} onChange={(event) => updateDraft('soundEnabled', event.target.checked)} disabled={locked} />
          </label>
        </div>
        <div className="settings-actions">
          <button type="submit" className="primary-button small-button" disabled={locked}>Save settings</button>
          <button type="button" className="secondary-button small-button" onClick={restoreDefaults} disabled={locked}>Restore defaults</button>
          <button type="button" className="text-button test-sound" onClick={onTestSound}><Volume2 size={15} /> Test sound</button>
        </div>
        {locked && <p className="settings-note">Pause and reset the timer before changing durations.</p>}
        {error && <p className="form-message error" role="alert">{error}</p>}
        {saved && <p className="form-message" role="status">Settings saved. Your next session is ready.</p>}
      </form>
    </section>
  )
}
