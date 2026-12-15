export default function Calendar({ activities, nowMinutes }) {
  const nextIndex = activities.findIndex((a) => a.minutes > nowMinutes)

  return (
    <ul className="list schedule">
      {activities.map((a, i) => {
        const state = a.minutes <= nowMinutes ? 'past' : i === nextIndex ? 'next' : ''
        return (
          <li key={`${a.at}-${i}`} className={state}>
            <span className="time">{a.label}</span>
            <span>{a.title}</span>
          </li>
        )
      })}
    </ul>
  )
}