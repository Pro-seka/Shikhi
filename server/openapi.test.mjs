// The API docs (public/openapi.json, shown by Swagger UI at /api-docs.html) must list every server action.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const spec = JSON.parse(readFileSync(new URL('../public/openapi.json', import.meta.url), 'utf8'))
const src = readFileSync(new URL('./app.mjs', import.meta.url), 'utf8')
const block = src.slice(src.indexOf('const ACTIONS = {'), src.indexOf('async function handle'))
const actions = [...block.matchAll(/^ {4}(?:async )?(\w+)\(me\b/gm)].map((m) => m[1])
assert.ok(actions.length > 10)
assert.deepEqual([...spec.components.schemas.Action.properties.type.enum].sort(), [...actions].sort(), 'every action documented, none made up')
for (const p of ['/state', '/register', '/login', '/logout', '/demo-login', '/act', '/scan/{course}']) assert.ok(spec.paths[p], `docs for ${p}`)
console.log('openapi ok')
