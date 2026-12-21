// Vercel: the same server as server/main.mjs, as one function for every /api/* path (see vercel.json).
// Data is kept in the Upstash Redis store linked to the project (server/durable.mjs), so it survives
// sleeps and several copies running at once. Without the store's settings it falls back to memory only.
// The OCR and meaning models are off here: too big for a function. Key words mark CQ; teachers mark the sheets.
import { createApp } from '../server/app.mjs'
import { durable, upstash } from '../server/durable.mjs'

const app = createApp({ dbPath: ':memory:', demo: true, ocr: false, meaning: false, secure: true, proxy: true })
const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN
export default url && token ? durable(app, upstash(url, token)) : (req, res) => app.handle(req, res)
