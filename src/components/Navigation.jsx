import { Home, CloudSun, CalendarDays, Newspaper, Bell } from 'lucide-react'

export const NAV_ITEMS = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'weather', label: 'Weather', Icon: CloudSun },
  { id: 'calendar', label: 'Calendar', Icon: CalendarDays },
  { id: 'news', label: 'News', Icon: Newspaper },
  { id: 'reminders', label: 'Reminders', Icon: Bell },
]

export default function Navigation({ view, onNavigate }) {
  return (
    <div className="nav" role="group" aria-label="Sections">
      {NAV_ITEMS.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          className={`btn ${view === id ? 'active' : ''}`}
          onClick={() => onNavigate(id)}
          aria-current={view === id ? 'page' : undefined}
          title={label}
        >
          <Icon size={20} aria-hidden="true" />
          <span>{label}</span>
        </button>
      ))}
    </div>
  )
}
