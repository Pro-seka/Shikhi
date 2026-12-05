export default function ModeTabs({ current }) {
  return (
    <nav className="modes" aria-label="Practice type">
      <a href="#check" aria-current={current === 'check' ? 'page' : undefined}>MCQ quick check</a>
      <a href="#cq" aria-current={current === 'cq' ? 'page' : undefined}>CQ checker</a>
    </nav>
  )
}
