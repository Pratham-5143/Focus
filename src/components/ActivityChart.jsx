import { ChartNoAxesColumnIncreasing } from 'lucide-react'

export default function ActivityChart({ days }) {
  const maxMinutes = Math.max(...days.map((day) => day.minutes), 30)

  return (
    <section className="panel activity-panel" aria-labelledby="activity-heading">
      <div className="panel-heading">
        <div className="panel-title-icon"><ChartNoAxesColumnIncreasing size={18} /></div>
        <div><p className="eyebrow">CONSISTENCY OVER INTENSITY</p><h2 id="activity-heading">This week</h2></div>
      </div>
      <div className="chart" role="img" aria-label={`Seven-day study activity: ${days.map((day) => `${day.label} ${day.minutes} minutes`).join(', ')}`}>
        {days.map((day) => {
          const height = day.minutes ? Math.max(8, (day.minutes / maxMinutes) * 100) : 4
          return (
            <div className={`chart-day ${day.isToday ? 'today' : ''}`} key={day.key} aria-label={`${day.label}: ${day.minutes} focus minutes`}>
              <span className="chart-value">{day.minutes || ''}</span>
              <div className="chart-track"><div className="chart-bar" style={{ height: `${height}%` }} /></div>
              <span className="chart-label">{day.label}</span>
              {day.isToday && <span className="chart-today-dot" aria-hidden="true" />}
            </div>
          )
        })}
      </div>
      <p className="chart-footnote">Minutes of completed focus time · Today is highlighted</p>
    </section>
  )
}
