import { ArrowLeft } from 'lucide-react'

// Practice pages lead back to the Practice hub.
export default function ModeTabs() {
  return <a className="link back" href="#check"><ArrowLeft size={18} aria-hidden="true" /> All practice</a>
}
