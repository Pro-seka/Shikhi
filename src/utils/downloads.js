// Mobile data is expensive in Bangladesh, so big one-time downloads wait until the person says yes.
// Without them Shikhi still works: key words only (meaning checker), or the teacher marks from the sheet images (sheet reader).
// On the server version these run on the server and phones download nothing.
export const DOWNLOADS = {
  meaning: { label: 'Meaning checker for offline use', size: '135 MB', without: 'Shikhi’s server checks meaning while you are online, so you don’t need this. Offline, only key words are checked.' },
  reader: { label: 'Bangla sheet reader', size: 'about 10 MB', without: 'Shikhi won’t read your CQ sheets. Your teacher marks them from the images.' },
}
const store = () => (typeof localStorage === 'undefined' ? null : localStorage)
const key = (k) => `shikhi.download.${k}`
export const allowed = (k) => !store() || store().getItem(key(k)) === 'yes' // node tests have no storage: allowed
export const allow = (k) => store()?.setItem(key(k), 'yes')
export const saveData = () => typeof navigator !== 'undefined' && navigator.connection?.saveData === true
