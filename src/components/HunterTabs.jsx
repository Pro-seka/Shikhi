const TABS = [['courses', 'Courses'], ['hunt', 'Simulations'], ['proof', 'My proof']]

export default function HunterTabs({ current }) {
  return (
    <nav className="modes three" aria-label="Courses and projects">
      {TABS.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={current === id ? 'page' : undefined}>{label}</a>)}
    </nav>
  )
}
