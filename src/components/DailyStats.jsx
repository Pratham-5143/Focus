import { Flame, Clock3, Target } from 'lucide-react'

export default function DailyStats({ stats, streak }) {
  const streakMessage = streak > 0
    ? streak === 1 ? 'A lovely start. Come back tomorrow.' : 'You’re showing up for yourself.'
    : 'Finish a focus session to start your streak.'

  return (
    <section className="stats-column" aria-label="Your study progress">
      <div className="section-heading">
        <div>
          <p className="eyebrow">A LITTLE PROGRESS, DAILY</p>
          <h2>Your progress</h2>
        </div>
        <span className="today-label">Today</span>
      </div>
      <article className="stat-card">
        <span className="stat-icon lilac"><Target size={19} /></span>
        <div><p>Focus sessions</p><strong>{stats.completedSessions}</strong><span>completed today</span></div>
      </article>
      <article className="stat-card">
        <span className="stat-icon peach"><Clock3 size={19} /></span>
        <div><p>Focused time</p><strong>{stats.totalFocusMinutes}<small> min</small></strong><span>of intentional study</span></div>
      </article>
      <article className="streak-card">
        <div className="streak-top"><span className="streak-icon"><Flame size={20} fill="currentColor" /></span><span className="streak-caption">CURRENT STREAK</span></div>
        <div className="streak-count">{streak}<span> {streak === 1 ? 'day' : 'days'}</span></div>
        <p>{streakMessage}</p>
      </article>
      <div className="gentle-note"><span aria-hidden="true">✦</span><p>Rest is part of the rhythm. Your break is productive too.</p></div>
    </section>
  )
}
