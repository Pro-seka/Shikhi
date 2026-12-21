import useMe from '../hooks/useMe.js'
import { Check, Lock, ShieldCheck } from 'lucide-react'
import PageHead from '../components/PageHead.jsx'
import Img from '../components/Img.jsx'
import { photos, plans, student } from '../utils/data.js'

export default function Parent() {
  const me = useMe()
  return (
    <>
      <PageHead kicker="Family plan · every Friday on WhatsApp" title="What a parent sees each week">
        Progress and weak topics only. Private doubts stay private.
      </PageHead>
      <div className="grid-2">
        <section className="wa" aria-label="Sample WhatsApp report">
          <div className="wa-top"><div className="avatar">S</div><div><b>Shikhi</b><small>Weekly report</small></div></div>
          <div className="wa-body">
            <div className="wa-msg">
              <p>আসসালামু আলাইকুম! এই সপ্তাহে <b>{me.name}</b>-এর অগ্রগতি:</p>
              <ul>
                <li>📚 ৬ দিন পড়েছে · মোট ১৬২ মিনিট</li>
                <li>✅ ৭টি দুর্বল টপিক আয়ত্তে এসেছে</li>
                <li>⚠️ রসায়ন: পর্যায় সারণি এখনো দুর্বল</li>
                <li>📅 পদার্থবিজ্ঞান ক্লাস টেস্ট: ৬ দিন পর</li>
              </ul>
              <p>পরামর্শ: আজ রাতে ১০ মিনিট রসায়ন রিভিশনে উৎসাহ দিন।</p>
              <small>Fri 9:00 PM <Check size={12} aria-hidden="true" /><Check size={12} aria-hidden="true" /></small>
            </div>
          </div>
        </section>
        <aside className="stack-col">
          <Img src={photos.group} alt="Students studying together around a laptop" className="side-img" />
          <section className="card">
            <h2><ShieldCheck size={20} aria-hidden="true" /> Built for trust</h2>
            <ul className="ticks">
              <li><Lock size={16} aria-hidden="true" /> Questions your child asks are never in the report</li>
              <li><Check size={16} aria-hidden="true" /> Parent consent before the first report</li>
              <li><Check size={16} aria-hidden="true" /> Pay with bKash or Nagad, no card needed</li>
            </ul>
          </section>
        </aside>
      </div>
      <section className="card">
        <div className="card-head"><h2>Plans</h2><span className="muted">per month</span></div>
        <div className="plans">
          {plans.map((p) => (
            <div key={p.name} className={`plan-card${p.current ? ' current' : ''}`}>
              {p.current && <span className="chip">Current plan</span>}
              <b>{p.name}</b>
              <strong>{p.price}</strong>
              <p>{p.note}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
