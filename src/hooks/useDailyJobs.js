import { useCallback, useEffect, useState } from 'react'
import useStored from './useStored.js'
import { sampleJobs } from '../utils/data.js'

// Public job boards with open CORS. LinkedIn has no public jobs API and forbids scraping, so it is not fetched here.
const FEEDS = [
  { name: 'Remotive', url: 'https://remotive.com/api/remote-jobs?limit=150', list: (d) => d.jobs },
  { name: 'Arbeitnow', url: 'https://www.arbeitnow.com/api/job-board-api', list: (d) => d.data },
]

const today = () => new Date().toISOString().slice(0, 10)

// shortcut: "daily" = first visit each day refreshes the cache; a server cron is needed for push alerts.
export default function useDailyJobs() {
  const [cache, setCache] = useStored('hunter.jobs', null)
  const [loading, setLoading] = useState(false)

  const refresh = useCallback(async () => {
    setLoading(true)
    const res = await Promise.allSettled(FEEDS.map(async (f) => {
      const r = await fetch(f.url)
      if (!r.ok) throw new Error(`${f.name} ${r.status}`)
      return f.list(await r.json()).map((j) => ({ title: j.title, tags: j.tags ?? [], company: j.company_name, url: j.url, source: f.name }))
    }))
    const jobs = res.flatMap((r) => (r.status === 'fulfilled' ? r.value : []))
    setCache({ date: today(), jobs: jobs.length ? jobs : sampleJobs, live: jobs.length > 0 })
    setLoading(false)
  }, [setCache])

  useEffect(() => { if (cache?.date !== today()) refresh() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return { jobs: cache?.jobs ?? sampleJobs, date: cache?.date, live: !!cache?.live, loading, refresh }
}
