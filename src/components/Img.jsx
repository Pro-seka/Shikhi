import { useState } from 'react'
import { BookOpen } from 'lucide-react'

// Stock photo with a drawn fallback, for when the image host is unreachable.
export default function Img({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <div className={`img-fallback ${className}`} role="img" aria-label={alt}>
        <BookOpen size={56} strokeWidth={1.5} aria-hidden="true" />
      </div>
    )
  }
  return <img className={className} src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />
}
