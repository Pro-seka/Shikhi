import { useState } from 'react'
import { act } from '../utils/api.js'

// Under 18: a parent agrees by passing on the code Shikhi texted them. Until then the student can study but not sit exams.
export default function ParentCode() {
  const [code, setCode] = useState('')
  return (
    <form className="card nudge" onSubmit={(e) => { e.preventDefault(); act('parentOk', { code }).catch(() => {}) }}>
      <div>
        <b>Ask your parent for the code</b>
        <p>We texted a 6-digit code to your parent’s phone. Entering it shows they agree. Exams open after that.</p>
        <div className="row">
          <label className="sr-only" htmlFor="pcode">Parent’s code</label>
          <input id="pcode" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={(e) => setCode(e.target.value)} placeholder="6 digits" />
          <button className="btn small">Confirm</button>
        </div>
      </div>
    </form>
  )
}
