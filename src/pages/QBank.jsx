// Chapter-wise question bank: subjects → chapters (with counts and progress) → questions answered in place.
// Flow studied from chorcha.net's public question bank (subject list, chapter chips with counts, answer + explanation);
// Shikhi's own design, words and SAMPLE questions.
import { useState } from 'react'
import { ArrowLeft, Bookmark, BookmarkCheck, Check, ChevronRight, RotateCcw, Search, Timer, X } from 'lucide-react'
import PageHead from '../components/PageHead.jsx'
import { useSynced } from '../utils/api.js'
import { bank, books, institutions, pickTest } from '../utils/bank.js'
import { tr } from '../utils/lang.js'

const L = 'কখগঘ'
const bn = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d])
const chapterCount = books.reduce((n, b) => n + b.chapters.length, 0)

// shortcut: answers and saved questions live in this browser only, move them to the server with practice results.
function useProgress() {
  const [ans, setAns] = useSynced('shikhi.bankAns', {})
  const [saved, setSaved] = useSynced('shikhi.bankSaved', [])
  return {
    ans, saved,
    answer: (id, k) => setAns((a) => ({ ...a, [id]: k })),
    clear: (ids) => setAns((a) => { const b = { ...a }; ids.forEach((i) => delete b[i]); return b }),
    toggle: (id) => setSaved((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id])),
  }
}
const tally = (qs, ans) => qs.reduce((t, q) => (ans[q.id] == null ? t : { ...t, done: t.done + 1, right: t.right + (ans[q.id] === q.answer) }), { done: 0, right: 0, total: qs.length })
const qsOf = (book) => book.chapters.flatMap((c) => c.questions)

// A timed test from the bank: the test builder reads these rules when it opens.
const testOn = (rules) => { localStorage.setItem('shikhi.testRules', JSON.stringify({ chapters: [], negative: false, ...rules })); location.hash = 'check/test' }

// #bank[/hsc|/model|/institution] are the tabs; /inst/<id>, /<book>[/<chapter>] and /saved are pages.
export default function QBank({ path }) {
  const [a, b] = path
  const p = useProgress()
  if (a === 'saved') return <Saved p={p} />
  if (a === 'inst') { const inst = institutions.find((i) => i.id === b); if (inst) return <Institution inst={inst} p={p} /> }
  const book = books.find((x) => x.id === a)
  const ch = book?.chapters.find((c) => String(c.n) === b)
  if (ch) return <Chapter book={book} ch={ch} p={p} />
  if (book) return <Book book={book} p={p} />
  return <Home p={p} tab={a === 'model' || a === 'institution' ? a : 'subject'} level={a === 'hsc' ? 'HSC' : 'SSC'} />
}

const Back = ({ href, children }) => <a className="link back" href={href}><ArrowLeft size={18} aria-hidden="true" /> {children}</a>

function Meter({ t }) {
  const pct = t.total ? Math.round((t.done / t.total) * 100) : 0
  return (
    <span className="bank-meter">
      <span className="meter" aria-hidden="true"><span style={{ width: `${pct}%` }} /></span>
      <small>{t.done ? `${t.done} of ${t.total} tried · ${t.right} right` : `${t.total} questions`}</small>
    </span>
  )
}

const TABS = [['model', '#bank/model', 'মডেল টেস্ট', 'Model test'], ['subject', '#bank', 'বিষয় ভিত্তিক', 'By subject'], ['institution', '#bank/institution', 'প্রতিষ্ঠান ভিত্তিক', 'By institution']]
const namesOf = (level) => books.filter((b) => b.level === level).map((b) => b.name)
const instSubjects = (inst) => books.filter((b) => b.level === 'HSC' && inst.families.includes(b.family)).map((b) => b.name)
const instRules = (inst) => ({ subjects: instSubjects(inst), n: inst.n, minutes: inst.minutes, negative: true })

function Home({ p, tab, level }) {
  const [text, setText] = useState('')
  const t = text.trim().toLowerCase()
  const found = t ? bank.filter((q) => `${q.q} ${q.options.join(' ')} ${q.chapter}`.toLowerCase().includes(t)) : []
  return (
    <>
      <PageHead kicker="প্রশ্নব্যাংক · SSC ও HSC" title={<>{tr('Every chapter,')} <span className="gold">{tr('every answer explained')}</span></>}>
        {bank.length} questions in {chapterCount} chapters of {books.length} SSC and HSC papers. Tap an option to check it straight away.
      </PageHead>
      <form className="card bank-search" role="search" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="bank-q" className="sr-only">{tr('Search the question bank')}</label>
        <Search size={20} aria-hidden="true" />
        <input id="bank-q" type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Search: বল, pH, HTML, সমাস…" autoComplete="off" />
        <a className="btn ghost small" href="#bank/saved"><BookmarkCheck size={18} aria-hidden="true" /> {tr('Saved')} <b className="count">{p.saved.length}</b></a>
      </form>
      {t ? (
        <section aria-live="polite">
          <h2 className="list-title">{found.length ? `${found.length} question${found.length === 1 ? '' : 's'} found` : `Nothing found for “${text.trim()}”`}</h2>
          {!found.length && <p className="muted">Try one word, a formula like “F = ma”, or a chapter name such as “পর্যায় সারণি”.</p>}
          {found.slice(0, 30).map((q) => <QCard key={q.id} q={q} p={p} where />)}
          {found.length > 30 && <p className="muted">Showing the first 30. Add another word to narrow it down.</p>}
        </section>
      ) : (
        <>
          <nav className="bank-tabs" aria-label="Question bank sections">
            {TABS.map(([k, href, bnLabel, en]) => <a key={k} href={href} aria-current={tab === k ? 'page' : undefined}><b>{bnLabel}</b><small>{en}</small></a>)}
          </nav>
          {tab === 'subject' && <Subjects p={p} level={level} />}
          {tab === 'model' && <Models />}
          {tab === 'institution' && <Institutions />}
        </>
      )}
    </>
  )
}

function Subjects({ p, level }) {
  return (
    <>
      <div className="seg level" role="group" aria-label="Class">
        {['SSC', 'HSC'].map((l) => <a key={l} href={l === 'SSC' ? '#bank' : '#bank/hsc'} aria-current={level === l ? 'page' : undefined}>{l} <small>{l === 'SSC' ? 'Class 9–10' : 'Class 11–12'}</small></a>)}
      </div>
      <div className="subjects">
        {books.filter((b) => b.level === level).map((b, i) => (
          <a key={b.id} href={`#bank/${b.id}`} className={`card subject tone-${i % 4}`}>
            <span className="subject-mark" aria-hidden="true">{b.bn[0]}</span>
            <span className="subject-name"><b>{b.bn}</b><small>{b.name} · {b.chapters.length} chapters</small></span>
            <Meter t={tally(qsOf(b), p.ans)} />
          </a>
        ))}
      </div>
    </>
  )
}

function Models() {
  const full = [
    ['SSC', 'SSC বিজ্ঞান মডেল টেস্ট', 'All 8 SSC subjects mixed', { subjects: namesOf('SSC'), n: 50, minutes: 50 }],
    ['HSC', 'HSC বিজ্ঞান মডেল টেস্ট', 'All 9 HSC papers mixed', { subjects: namesOf('HSC'), n: 50, minutes: 50 }],
    ['ভর্তি', 'ভর্তি প্রস্তুতি মডেল টেস্ট', 'HSC science, −0.25 for each wrong answer', { subjects: namesOf('HSC'), n: 60, minutes: 60, negative: true }],
  ]
  return (
    <>
      <div className="subjects">
        {full.map(([tag, title, text, rules], i) => (
          <article key={title} className={`card model-card tone-${i % 4}`}>
            <span className="chip">{tag}</span>
            <b>{title}</b>
            <span className="muted">{text}. {rules.n} questions, {rules.minutes} minutes.</span>
            <button className="btn small" onClick={() => testOn(rules)}><Timer size={16} aria-hidden="true" /> Start</button>
          </article>
        ))}
      </div>
      {['SSC', 'HSC'].map((level) => (
        <section key={level} className="card model-tests">
          <h2>{level} subject tests</h2>
          <p className="muted">25 questions, 25 minutes. You can change the rules before you start.</p>
          <div className="chips">
            {books.filter((b) => b.level === level).map((b) => <button type="button" key={b.id} className="chip btn-chip" onClick={() => testOn({ subjects: [b.name], n: 25, minutes: 25 })}><Timer size={16} aria-hidden="true" /> {b.bn}</button>)}
          </div>
        </section>
      ))}
    </>
  )
}

function Institutions() {
  return (
    <>
      <p className="note">Practice sets in the usual style of each admission test, made from Shikhi’s sample HSC questions. They are not real past papers; check each university’s official circular for the real rules.</p>
      <div className="subjects">
        {institutions.map((inst, i) => (
          <a key={inst.id} href={`#bank/inst/${inst.id}`} className={`card subject tone-${i % 4}`}>
            <span className="subject-mark" aria-hidden="true">{inst.bn[0]}</span>
            <span className="subject-name"><b>{inst.bn}</b><small>{inst.en} · {inst.unit}</small></span>
            <span className="muted inst-format">{inst.n} MCQ · {inst.minutes} min · {inst.families.join(', ')}</span>
          </a>
        ))}
      </div>
    </>
  )
}

function Institution({ inst, p }) {
  const rules = instRules(inst)
  // Same questions every visit: a seeded pick from the HSC bank.
  let s = [...inst.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 2147483647, 7) || 1
  const list = pickTest(rules, () => ((s = (s * 16807) % 2147483647) / 2147483647))
  return (
    <>
      <Back href="#bank/institution">By institution</Back>
      <PageHead kicker={`${inst.unit} · ভর্তি প্রস্তুতি`} title={inst.bn}>
        {inst.en}. Practise in this test’s usual format: {inst.n} MCQ in {inst.minutes} minutes, 0.25 off for each wrong answer.
      </PageHead>
      <section className="card inst-card">
        <ul className="job-facts">
          <li><b>{list.length}</b> sample questions</li>
          <li><b>{inst.minutes}</b> minutes</li>
          <li>{inst.families.join(' · ')}</li>
        </ul>
        <p className="note">Sample questions from Shikhi’s HSC bank, not this university’s past papers.</p>
        <button className="btn" onClick={() => testOn(rules)}><Timer size={18} aria-hidden="true" /> {tr('Start the timed test')}</button>
      </section>
      <h2 className="list-title">{tr('Read and answer at your own pace')}</h2>
      {list.map((q) => <QCard key={q.id} q={q} p={p} where />)}
    </>
  )
}

function Book({ book, p }) {
  const all = qsOf(book)
  return (
    <>
      <Back href={book.level === 'HSC' ? '#bank/hsc' : '#bank'}>{book.level} subjects</Back>
      <PageHead kicker={`${book.name} · ${book.level}`} title={book.bn}>
        {book.chapters.length} chapters, {all.length} questions. Pick a chapter, or test yourself on the whole book.
      </PageHead>
      <div className="row">
        <button className="btn" onClick={() => testOn({ subjects: [book.name], n: 25, minutes: 25 })}><Timer size={18} aria-hidden="true" /> Model test · 25 questions</button>
      </div>
      <ol className="card chapter-list">
        {book.chapters.map((c) => (
          <li key={c.n}>
            <a href={`#bank/${book.id}/${c.n}`}>
              <span className="ch-no" aria-hidden="true">{bn(c.n)}</span>
              <span className="ch-name"><b><span className="sr-only">Chapter {c.n}: </span>{c.name}</b><Meter t={tally(c.questions, p.ans)} /></span>
              <ChevronRight size={20} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ol>
    </>
  )
}

const FILTERS = [['all', 'All'], ['new', 'Not tried'], ['wrong', 'Wrong'], ['saved', 'Saved']]

function Chapter({ book, ch, p }) {
  const [show, setShow] = useState('all')
  const t = tally(ch.questions, p.ans)
  const keep = {
    all: () => true,
    new: (q) => p.ans[q.id] == null,
    wrong: (q) => p.ans[q.id] != null && p.ans[q.id] !== q.answer,
    saved: (q) => p.saved.includes(q.id),
  }
  const list = ch.questions.filter(keep[show])
  const empty = { new: tr('You have tried every question here.'), wrong: tr('No wrong answers in this chapter.'), saved: tr('No saved questions in this chapter. Tap the bookmark on a question to keep it.') }
  return (
    <>
      <Back href={`#bank/${book.id}`}>{book.bn}</Back>
      <nav className="ch-chips" aria-label={`${book.bn} chapters`}>
        {book.chapters.map((c) => (
          <a key={c.n} href={`#bank/${book.id}/${c.n}`} aria-current={c.n === ch.n ? 'page' : undefined}>
            {bn(c.n)}. {c.name} <small>({bn(c.questions.length)})</small>
          </a>
        ))}
      </nav>
      <PageHead kicker={`অধ্যায় ${bn(ch.n)} · ${book.bn}`} title={ch.name}>
        {t.total} questions{t.done ? `, ${t.done} tried, ${t.right} right` : ''}. Answer first, then read why.
      </PageHead>
      <div className="bank-tools">
        <div className="seg" role="group" aria-label="Show questions">
          {FILTERS.map(([k, label]) => (
            <button key={k} type="button" aria-pressed={show === k} onClick={() => setShow(k)}>
              {tr(label)} <small>{ch.questions.filter(keep[k]).length}</small>
            </button>
          ))}
        </div>
        <div className="row">
          <button className="btn small" onClick={() => testOn({ subjects: [book.name], chapters: [ch.name], n: 10, minutes: 10 })}><Timer size={16} aria-hidden="true" /> {tr('Timed test')}</button>
          {t.done > 0 && <button className="btn small ghost" onClick={() => p.clear(ch.questions.map((q) => q.id))}><RotateCcw size={16} aria-hidden="true" /> {tr('Clear answers')}</button>}
        </div>
      </div>
      {list.length ? list.map((q) => <QCard key={q.id} q={q} n={ch.questions.indexOf(q) + 1} p={p} />) : <p className="card muted">{empty[show]}</p>}
      {ch.n < book.chapters.length && (
        <a className="card next-ch" href={`#bank/${book.id}/${ch.n + 1}`}>
          <span><small className="muted">{tr('Next chapter')}</small><b>{bn(ch.n + 1)}. {book.chapters[ch.n].name}</b></span>
          <ChevronRight size={20} aria-hidden="true" />
        </a>
      )}
    </>
  )
}

function Saved({ p }) {
  const list = bank.filter((q) => p.saved.includes(q.id))
  return (
    <>
      <Back href="#bank">{tr('Question bank')}</Back>
      <PageHead kicker="প্রশ্নব্যাংক" title={tr('Saved questions')}>Questions you bookmarked, from every subject. Go over them before an exam.</PageHead>
      {list.length ? list.map((q) => <QCard key={q.id} q={q} p={p} where />) : (
        <section className="card">
          <p>{tr('Nothing saved yet. Tap the bookmark on any question to keep it here.')}</p>
          <a className="btn" href="#bank">{tr('Open the question bank')}</a>
        </section>
      )}
    </>
  )
}

// One question: tap an option to answer, see right or wrong (icon and words, not only colour) and the explanation.
function QCard({ q, n, p, where }) {
  const picked = p.ans[q.id]
  const done = picked != null
  const right = picked === q.answer
  const saved = p.saved.includes(q.id)
  return (
    <article className={`card bank-q${done ? (right ? ' is-right' : ' is-wrong') : ''}`}>
      <div className="bank-q-head">
        <span className="chip">{where ? `${q.subject} · ${q.chapter}` : `প্রশ্ন ${bn(n)}`}</span>
        {q.sample && <span className="chip sample">{tr('Sample')}</span>}
        <button type="button" className="icon-btn save" aria-pressed={saved} aria-label={saved ? tr('Remove from saved') : tr('Save this question')} onClick={() => p.toggle(q.id)}>
          {saved ? <BookmarkCheck size={20} aria-hidden="true" /> : <Bookmark size={20} aria-hidden="true" />}
        </button>
      </div>
      <p className="q-text"><b>{q.q}</b></p>
      <div className="bank-opts" role="group" aria-label="Options">
        {q.options.map((o, k) => {
          const state = !done ? '' : k === q.answer ? 'right' : k === picked ? 'wrong' : 'dim'
          return (
            <button key={k} type="button" className={`bank-opt ${state}`} disabled={done} onClick={() => p.answer(q.id, k)}>
              <span className="letter">{L[k]}</span>
              <span>{o}</span>
              {state === 'right' && <Check className="mark" size={18} aria-label="correct answer" />}
              {state === 'wrong' && <X className="mark" size={18} aria-label="your answer, wrong" />}
            </button>
          )
        })}
      </div>
      {done ? (
        <div className="why" role="status">
          <b>{right ? tr('Correct') : <>{tr('Wrong. The answer is')} {L[q.answer]}</>}</b> {q.why}
          <button type="button" className="link plain" onClick={() => p.clear([q.id])}>{tr('Try again')}</button>
        </div>
      ) : (
        <details><summary>{tr('Just show the answer')}</summary><p className="why"><b>{L[q.answer]}. {q.options[q.answer]}</b>: {q.why}</p></details>
      )}
    </article>
  )
}
