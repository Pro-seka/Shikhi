// Written CQ answers handed in as a scanned PDF: render each page, read the Bangla + English text, split it into parts ক–ঘ.
// Free libraries: pdf.js (Apache-2.0) renders pages, Tesseract.js (Apache-2.0) reads them with its Bangla ('ben') and English data.
// Both load only when a PDF is chosen. The page images stay on this device (IndexedDB) so the teacher can mark from the sheet itself.

export const SCAN = { minutes: 10, maxPages: 8, maxMB: 20 } // time after pens-down to scan and upload

const MARK = /(?:^|\n)[ \t]*(?:প্রশ্ন[ \t]*[০-৯\d]+[ \t]*[.:)।]?\s*)?\(?[ \t]*([কখগঘ])[ \t]*[.)।:–-]/g

// Text of the whole sheet → [[ক, খ, গ, ঘ], …] for each CQ. A new ক (or a part out of order) starts the next CQ.
export function splitParts(text, cqCount) {
  const out = Array.from({ length: cqCount }, () => ['', '', '', ''])
  const marks = [...text.normalize('NFC').matchAll(MARK)].map((m) => ({ part: 'কখগঘ'.indexOf(m[1]), at: m.index, end: m.index + m[0].length }))
  let q = 0, last = -1
  marks.forEach((m, k) => {
    if (m.part <= last) { q++; last = -1 }
    if (q >= cqCount) return
    const body = text.slice(m.end, marks[k + 1]?.at ?? text.length).replace(/\s+/g, ' ').trim()
    out[q][m.part] = out[q][m.part] ? `${out[q][m.part]} ${body}` : body
    last = m.part
  })
  return out
}

// Whether the sheet shows the student's Shikhi ID (SP-2026-0012), in English or Bangla digits, spaced or not.
export const hasId = (text, id) => {
  const digits = (s) => s.replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/\D/g, '')
  return digits(text).includes(digits(id))
}

// Parts that came out empty, as 'CQ 1 খ', so the student can rescan before time runs out.
export const missingParts = (parts) => parts.flatMap((p, q) => p.flatMap((t, i) => (t ? [] : [`CQ ${q + 1} ${'কখগঘ'[i]}`])))

// PDF file → { pages: [jpeg data URL], text, confidence: the lowest page's reading confidence, 0–100 }. onStep(text) reports progress.
// read: false (the reader isn't downloaded, to save data) keeps the page images only: confidence null, and the teacher marks from them.
// width: page image size. 1600 when the server reads the images (enough for handwriting, ~250 KB a page).
export async function readPdf(file, onStep = () => {}, { read = true, width = 1100 } = {}) {
  if (file.type !== 'application/pdf') throw new Error('Choose a PDF file.')
  if (file.size > SCAN.maxMB * 1e6) throw new Error(`The PDF is over ${SCAN.maxMB} MB. Scan in black and white or at a lower quality.`)
  onStep('Opening the PDF…')
  const [pdfjs, { default: workerUrl }, { createWorker }] = await Promise.all([
    import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url'), import('tesseract.js'),
  ])
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl
  const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise
  if (doc.numPages > SCAN.maxPages) throw new Error(`The PDF has ${doc.numPages} pages. The most is ${SCAN.maxPages}.`)
  if (read) onStep('Getting the Bangla reader ready (first time only)…')
  const worker = read ? await createWorker(['ben', 'eng']) : null
  const maths = read ? await createWorker('eng') : null // numbers and formulas: the Bangla reader turns “4000 N” into “40001খ”
  await maths?.setParameters({ tessedit_pageseg_mode: '7' }) // one line at a time
  const pages = [], texts = [], sure = []
  try {
    for (let n = 1; n <= doc.numPages; n++) {
      onStep(`${read ? 'Reading' : 'Saving'} page ${n} of ${doc.numPages}…`)
      const page = await doc.getPage(n)
      const view = page.getViewport({ scale: 1 })
      const canvas = document.createElement('canvas')
      const scale = 1800 / view.width // enough detail for handwriting
      const vp = page.getViewport({ scale })
      Object.assign(canvas, { width: vp.width, height: vp.height })
      // 'print' draws in one go; 'display' waits for screen repaints, which stop if the student switches apps mid-upload
      await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp, intent: 'print' }).promise
      if (read) { const r = await readPage(canvas, worker, maths); texts.push(r.text); sure.push(r.confidence) }
      pages.push(shrink(canvas, width))
    }
  } finally { await Promise.all([worker?.terminate(), maths?.terminate()]) }
  return { pages, text: texts.join('\n'), confidence: read ? Math.round(Math.min(...sure)) : null }
}

// Downloads the Bangla and English reading data now (about 10 MB), so it is ready before the exam clock runs.
export async function warmReader() {
  const { createWorker } = await import('tesseract.js')
  const w = await createWorker(['ben', 'eng'])
  await w.terminate()
}

// Read the page in Bangla + English, then read every run of numbers, Latin letters and symbols again in English only.
const BN_DIGIT = /[০-৯]/
const isMath = (w) => /[0-9০-৯A-Za-z=+×*/^<>²]/.test(w) && !/^\(?[কখগঘ][.)।:]?$/.test(w)
export async function readPage(canvas, worker, maths) { // canvas: a browser canvas, or an image Buffer on the server
  const { data } = await worker.recognize(canvas, {}, { blocks: true })
  const lines = (data.blocks ?? []).flatMap((b) => b.paragraphs.flatMap((p) => p.lines))
  // No lines, or too unclear to mark (the teacher marks from the sheet): skip the slow second pass.
  if (!lines.length || data.confidence < 60) return { text: data.text, confidence: data.confidence }
  const out = []
  for (const line of lines) {
    const runs = []
    line.words.forEach((w) => { const m = isMath(w.text), last = runs.at(-1); if (last && last.math === m) last.words.push(w); else runs.push({ math: m, words: [w] }) })
    const parts = []
    for (const r of runs) {
      const first = r.words.map((w) => w.text).join(' ')
      if (!r.math) { parts.push(first); continue }
      const x0 = Math.min(...r.words.map((w) => w.bbox.x0)) - 6, y0 = Math.min(...r.words.map((w) => w.bbox.y0)) - 6
      const x1 = Math.max(...r.words.map((w) => w.bbox.x1)) + 6, y1 = Math.max(...r.words.map((w) => w.bbox.y1)) + 6
      const again = (await maths.recognize(canvas, { rectangle: { left: Math.max(0, x0), top: Math.max(0, y0), width: x1 - x0, height: y1 - y0 } })).data.text.trim()
      parts.push(again ? (BN_DIGIT.test(first) ? `${first} ${again}` : again) : first) // keep Bangla digits as written too
    }
    out.push(parts.join(' '))
  }
  return { text: out.join('\n'), confidence: data.confidence }
}

function shrink(canvas, width) {
  const c = document.createElement('canvas')
  Object.assign(c, { width, height: Math.round((canvas.height * width) / canvas.width) })
  c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height)
  return c.toDataURL('image/jpeg', 0.7)
}

// ---------- Page images on this device ----------
const db = () => new Promise((ok, fail) => {
  const r = indexedDB.open('shikhi-scans', 1)
  r.onupgradeneeded = () => r.result.createObjectStore('scans')
  r.onsuccess = () => ok(r.result)
  r.onerror = () => fail(r.error)
})
const run = async (mode, fn) => { const d = await db(); return new Promise((ok, fail) => { const t = d.transaction('scans', mode); const r = fn(t.objectStore('scans')); t.oncomplete = () => ok(r.result); t.onerror = () => fail(t.error) }) }
export const saveScan = (id, pages) => run('readwrite', (s) => s.put(pages, id))
export const loadScan = (id) => run('readonly', (s) => s.get(id))
export const dropScan = (id) => run('readwrite', (s) => s.delete(id))
