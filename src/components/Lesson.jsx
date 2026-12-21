import { useEffect, useState } from 'react'
import { PlayCircle } from 'lucide-react'
import useStored from '../hooks/useStored.js'
import { ytSearchUrl } from '../utils/hunter.js'

const KEY = import.meta.env.VITE_YT_KEY

// One course lesson. With VITE_YT_KEY set, picks the top YouTube video (cached; a search costs 100 of the 10,000 daily quota).
// Without a key it links to the YouTube search for the same query.
export default function Lesson({ step, index }) {
  const [videos, setVideos] = useStored('hunter.yt', {})
  const [failed, setFailed] = useState(false)
  const v = videos[step.q]

  useEffect(() => {
    if (!KEY || v || failed) return
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=1&relevanceLanguage=en&q=${encodeURIComponent(step.q)}&key=${KEY}`
    fetch(url).then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((d) => {
      const it = d.items?.[0]
      if (!it) return setFailed(true)
      setVideos((all) => ({ ...all, [step.q]: { id: it.id.videoId, title: it.snippet.title, channel: it.snippet.channelTitle, thumb: it.snippet.thumbnails.medium.url } }))
    }).catch(() => setFailed(true))
  }, [step.q, v, failed, setVideos])

  return (
    <li className="lesson">
      <span className="letter">{index + 1}</span>
      <div className="plan-body">
        <b>{step.t}</b>
        {v
          ? <a className="yt" href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noreferrer">
              <img src={v.thumb} alt="" width="96" height="54" loading="lazy" />
              <span>{v.title.replace(/&#39;/g, '’').replace(/&amp;/g, '&').replace(/&quot;/g, '"')}<small>{v.channel}</small></span>
            </a>
          : <a className="link" href={ytSearchUrl(step.q)} target="_blank" rel="noreferrer"><PlayCircle size={18} aria-hidden="true" /> Watch on YouTube</a>}
      </div>
    </li>
  )
}
