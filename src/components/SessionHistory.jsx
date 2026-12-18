import { BookOpenCheck, Trash2 } from 'lucide-react'

function formatSessionDate(value) {
  const date = new Date(value)
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(date)
}

function formatSessionTime(value) {
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(value))
}

export default function SessionHistory({ sessions, onClear }) {
  return (
    <section className="panel history-panel" aria-labelledby="history-heading">
      <div className="panel-heading history-heading">
        <div className="panel-title-icon mint"><BookOpenCheck size={18} /></div>
        <div><p className="eyebrow">YOUR RECENT WINS</p><h2 id="history-heading">Session history</h2></div>
        {sessions.length > 0 && <button className="text-button clear-button" type="button" onClick={onClear}><Trash2 size={15} /> Clear</button>}
      </div>
      {sessions.length === 0 ? (
        <div className="empty-history"><span>✦</span><p>Your completed focus sessions will show up here.</p></div>
      ) : (
        <ul className="session-list">
          {sessions.slice(0, 5).map((session) => (
            <li key={session.id}>
              <span className="session-check" aria-hidden="true">✓</span>
              <span className="session-date"><strong>{formatSessionDate(session.completedAt)}</strong><small>{formatSessionTime(session.completedAt)}</small></span>
              <span className="session-duration">{Math.round(session.durationSeconds / 60)} min <small>focus</small></span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
