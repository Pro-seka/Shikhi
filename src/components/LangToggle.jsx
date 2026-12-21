import { setLang, useLang } from '../utils/lang.js'

// One tap between Bangla and English. Shows the other language's name, written in that language.
export default function LangToggle() {
  const lang = useLang()
  const next = lang === 'bn' ? 'en' : 'bn'
  return (
    <button type="button" className="btn small ghost lang-toggle" lang={next} onClick={() => setLang(next)} aria-label={next === 'en' ? 'Show in English' : 'বাংলায় দেখাও'}>
      {next === 'en' ? 'English' : 'বাংলা'}
    </button>
  )
}
