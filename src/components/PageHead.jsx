export default function PageHead({ kicker, title, children }) {
  return (
    <header className="page-head">
      {kicker && <p className="kicker">{kicker}</p>}
      <h1>{title}</h1>
      {children && <p className="lede">{children}</p>}
    </header>
  )
}
