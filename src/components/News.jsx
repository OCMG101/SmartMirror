export default function News({ items }) {
  return (
    <ul className="news">
      {items.map((n) => (
        <li key={n.title}>
          <h3>{n.title}</h3>
          <p className="muted">{n.text}</p>
        </li>
      ))}
    </ul>
  )
}
