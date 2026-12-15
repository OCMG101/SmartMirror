import { Sun, Droplets, CalendarDays, Bell, MapPin } from 'lucide-react'

// Home dashboard: four corner widgets around the camera feed.
// With `minimal`, only the greeting/clock stays visible (used while a section panel is open).
export default function Home({ now, greeting, weather, place, upcoming, reminders, minimal }) {
  const time = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  const seconds = String(now.getSeconds()).padStart(2, '0')
  const date = now.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <>
      <section className="glass corner tl">
        <p className="greeting">{greeting}</p>
        <p className="clock">
          {time}
          <span className="seconds">{seconds}</span>
        </p>
        <p className="date">{date}</p>
      </section>

      {!minimal && (
        <>
          <section className="glass corner tr">
            {place && (
              <p className="place">
                <MapPin size={13} aria-hidden="true" /> {place}
              </p>
            )}
            <div className="wx">
              <Sun size={34} className="accent" aria-hidden="true" />
              <div>
                <p className="wx-temp">{weather.temp}°C</p>
                <p className="muted">{weather.condition}</p>
              </div>
            </div>
            <p className="muted humidity">
              <Droplets size={14} aria-hidden="true" /> Humidity {weather.humidity}%
            </p>
          </section>

          <section className="glass corner bl">
            <h3>
              <CalendarDays size={14} aria-hidden="true" /> Upcoming
            </h3>
            {upcoming.length ? (
              <ul className="list">
                {upcoming.slice(0, 3).map((a, i) => (
                  <li key={`${a.at}-${i}`}>
                    <span>{a.title}</span>
                    <span className="time">{a.label}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">Nothing else scheduled today.</p>
            )}
          </section>

          <section className="glass corner br">
            <h3>
              <Bell size={14} aria-hidden="true" /> Reminders
            </h3>
            <ul className="list">
              {reminders.slice(0, 3).map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </section>
        </>
      )}
    </>
  )
}