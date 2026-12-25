#!/usr/bin/env node
/**
 * Writes the production Worker's settings file (`wrangler.local.jsonc`, which
 * git ignores) from `wrangler.jsonc`, filling in what is per-instance from the
 * environment, for a deploy run where the gitignored file doesn't exist:
 *
 *   DATABASE_ID=<d1 database id> VAR_SHEET_ID=… VAR_ALLOWED_ORIGINS=… node scripts/settings-from-env.mjs
 *
 * Each `VAR_<NAME>` replaces the value of `<NAME>` under `vars`; a name the
 * file doesn't have is refused, so a typo can't go unnoticed. `DATABASE_ID`
 * replaces the D1 database's placeholder id, and is required. The
 * Worker's own secrets stay on Cloudflare, set with `wrangler secret put`.
 */
import { readFileSync, writeFileSync } from 'node:fs'

const dir = new URL('..', import.meta.url)
let text = readFileSync(new URL('wrangler.jsonc', dir), 'utf8')

const fail = (message) => {
  console.error(`::error::${message}`)
  process.exit(1)
}
const quoted = (value) => JSON.stringify(value)

const databaseId = process.env.DATABASE_ID?.trim()
if (!databaseId) fail('DATABASE_ID is empty: the deploy would point at no database')
if (!text.includes('"database_id": "00000000-0000-0000-0000-000000000000"')) fail('wrangler.jsonc has no placeholder database_id to replace')
text = text.replace('"database_id": "00000000-0000-0000-0000-000000000000"', `"database_id": ${quoted(databaseId)}`)

const shown = []
for (const [key, value] of Object.entries(process.env)) {
  if (!key.startsWith('VAR_')) continue
  const name = key.slice(4)
  const line = new RegExp(`("${name}":\\s*)"(?:[^"\\\\]|\\\\.)*"`)
  if (!line.test(text)) fail(`wrangler.jsonc has no var named ${name}`)
  text = text.replace(line, (_, start) => start + quoted(value))
  shown.push(name)
}

writeFileSync(new URL('wrangler.local.jsonc', dir), text)
// Names only: the log of a public repo's deploy is public.
console.log(`wrote wrangler.local.jsonc: the database id; ${shown.join(', ') || 'no vars replaced'}`)
