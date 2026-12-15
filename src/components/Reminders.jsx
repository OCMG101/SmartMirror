export default function Reminders({ items }) {
  return (
    <ul className="reminders">
      {items.map((r) => (
        <li key={r}>{r}</li>
      ))}
    </ul>
  )
}
