export default function Reminders({ items }) {
  return (
    <ul className="reminders">
      {items.map((r, i) => (
        <li key={`${i}-${r}`}>{r}</li>
      ))}
    </ul>
  )
}