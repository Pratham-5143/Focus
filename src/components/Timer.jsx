import { Pause, Play, RotateCcw } from 'lucide-react'

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60)
  const remainder = seconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`
}

export default function Timer({
  mode,
  status,
  remainingSeconds,
  totalSeconds,
  onSelectMode,
  onStart,
  onPause,
  onReset,
}) {
  const progress = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0
  const circumference = 2 * Math.PI * 118
  const offset = circumference * (1 - progress)
  const isLocked = status !== 'idle'

  return (
    <section className={`timer-card ${mode}`} aria-labelledby="timer-heading">
      <div className="timer-card-top">
        <div>
          <p className="eyebrow">YOUR FOCUS SPACE</p>
          <h2 id="timer-heading">One thing at a time.</h2>
        </div>
        <span className={`session-status ${status}`}><span />{status === 'running' ? 'In session' : status === 'paused' ? 'Paused' : 'Ready when you are'}</span>
      </div>

      <div className="mode-tabs" role="group" aria-label="Timer mode">
        <button type="button" className={mode === 'focus' ? 'active' : ''} onClick={() => onSelectMode('focus')} disabled={isLocked} aria-pressed={mode === 'focus'}>Focus</button>
        <button type="button" className={mode === 'break' ? 'active' : ''} onClick={() => onSelectMode('break')} disabled={isLocked} aria-pressed={mode === 'break'}>Break</button>
      </div>

      <div className="timer-face" aria-label={`${mode} timer: ${formatTime(remainingSeconds)} remaining`}>
        <svg className="progress-ring" viewBox="0 0 260 260" aria-hidden="true">
          <circle className="ring-track" cx="130" cy="130" r="118" />
          <circle
            className="ring-progress"
            cx="130"
            cy="130"
            r="118"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="timer-readout">
          <span className="timer-mode-label">{mode === 'focus' ? 'DEEP FOCUS' : 'TAKE A BREATH'}</span>
          <span className="timer-digits" aria-live="off">{formatTime(remainingSeconds)}</span>
          <span className="timer-subtitle">{status === 'running' ? 'time to stay present' : 'minutes for your mind'}</span>
        </div>
      </div>

      <div className="timer-controls">
        {status === 'running' ? (
          <button type="button" className="primary-button" onClick={onPause}><Pause size={18} fill="currentColor" /> Pause</button>
        ) : (
          <button type="button" className="primary-button" onClick={onStart}><Play size={18} fill="currentColor" /> {status === 'paused' ? 'Resume session' : `Start ${mode}`}</button>
        )}
        <button type="button" className="secondary-button" onClick={onReset} aria-label="Reset current session"><RotateCcw size={17} /> Reset</button>
      </div>
      <p className="timer-hint">{status === 'running' ? 'You’re doing great. Keep your attention here.' : 'Small steps make meaningful progress.'}</p>
    </section>
  )
}
