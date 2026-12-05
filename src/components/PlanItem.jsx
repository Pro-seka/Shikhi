import { motion } from 'framer-motion'
import { Check, Clock } from 'lucide-react'

export default function PlanItem({ item, done, onToggle, index }) {
  return (
    <motion.li
      className={`plan-item${item.weak ? ' weak' : ''}${done ? ' done' : ''}`}
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.06 * index }}
    >
      <button className="tick" onClick={onToggle} aria-pressed={done} aria-label={`Mark ${item.task} ${done ? 'not done' : 'done'}`}>
        {done && <Check size={18} strokeWidth={3} aria-hidden="true" />}
      </button>
      <div className="plan-body">
        <small>{item.subject} · {item.chapter}</small>
        <b>{item.task}</b>
        <span className="plan-meta">{item.questions} questions{item.weak && <em className="chip-weak">Weak topic</em>}</span>
      </div>
      <span className="mins"><Clock size={15} aria-hidden="true" /> {item.minutes} min</span>
    </motion.li>
  )
}
