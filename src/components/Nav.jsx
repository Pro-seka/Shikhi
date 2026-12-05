import { CalendarCheck, ClipboardCheck, MessageCircle, TrendingUp, Users } from 'lucide-react'

const LINKS = [
  { id: 'today', label: 'Today', icon: CalendarCheck },
  { id: 'check', label: 'Check', icon: ClipboardCheck },
  { id: 'ask', label: 'Ask', icon: MessageCircle },
  { id: 'progress', label: 'Progress', icon: TrendingUp },
  { id: 'parent', label: 'Parent', icon: Users },
]

export default function Nav({ current }) {
  return (
    <nav className="nav" aria-label="Main">
      <ul>
        {LINKS.map(({ id, label, icon: Icon }) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={current === id ? 'page' : undefined}>
              <Icon size={22} aria-hidden="true" />
              <span>{label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
