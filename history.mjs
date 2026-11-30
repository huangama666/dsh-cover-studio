import { createHash } from 'node:crypto'
import { closeSync, mkdirSync, openSync } from 'node:fs'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const PAGE_SIZE = 16
const RUN_EXPIRY_MS = 10 * 60 * 1000
const SCHEMA_VERSION = 2

function dbForProfile(profileDirectory, platform) {
  const dir = join(profileDirectory, platform === 'wechat' ? 'wechat-cover' : 'xhs-cover')
  mkdirSync(dir, { recursive: true, mode: 0o700 })
  const path = join(dir, 'history.sqlite')
  closeSync(openSync(path, 'a', 0o600))
  const db = new DatabaseSync(path)
  try {
    db.exec('PRAGMA busy_timeout = 2000; PRAGMA journal_mode = WAL; BEGIN IMMEDIATE;')
    const version = db.prepare('PRAGMA user_version').get().user_version
    if (version === 0) db.exec(
      'CREATE TABLE generation (' +
      'id INTEGER PRIMARY KEY, request_key TEXT NOT NULL UNIQUE, fingerprint TEXT NOT NULL, ' +
      'template TEXT NOT NULL, copy TEXT NOT NULL, model TEXT NOT NULL, ' +
      'reference_type TEXT NOT NULL, reference_bytes BLOB NOT NULL, layout_prompt TEXT, ' +
      "state TEXT NOT NULL CHECK(state IN ('running','succeeded','failed','interrupted')), " +
      'created_at INTEGER NOT NULL, finished_at INTEGER, ' +
      'result_type TEXT, result_bytes BLOB, error_status INTEGER, error_message TEXT, ' +
      "CHECK ((state = 'succeeded') = (result_bytes IS NOT NULL)), " +
      'CHECK ((result_type IS NULL) = (result_bytes IS NULL))' +
      ') STRICT; PRAGMA user_version = ' + SCHEMA_VERSION + ';',
    )
    else if (version === 1) db.exec('ALTER TABLE generation ADD COLUMN layout_prompt TEXT; PRAGMA user_version = 2;')
    else if (version !== SCHEMA_VERSION) throw new Error('Unsupported cover history schema: ' + version)
    db.exec('COMMIT')
    return db
  } catch (error) {
    db.close()
    throw error
  }
}

function mapRecord(row) {
  return {
    id: row.id, template: row.template, copy: row.copy, model: row.model, state: row.state,
    createdAt: row.created_at, finishedAt: row.finished_at,
    layout: row.layout_prompt, hasReference: Boolean(row.has_reference), error: row.error_message, hasImage: row.state === 'succeeded',
  }
}

export function openHistory(profileDirectory, platform = 'xhs') {
  const db = dbForProfile(profileDirectory, platform)
  const insert = db.prepare(
    "INSERT INTO generation (request_key,fingerprint,template,copy,model,reference_type,reference_bytes,layout_prompt,state,created_at) VALUES (?,?,?,?,?,?,?,?,'running',?) ON CONFLICT(request_key) DO NOTHING RETURNING id",
  )
  const existing = db.prepare('SELECT id,fingerprint,state,error_status,error_message FROM generation WHERE request_key = ?')
  const succeeded = db.prepare("UPDATE generation SET state='succeeded',result_type=?,result_bytes=?,finished_at=? WHERE id=? AND state IN ('running','interrupted')")
  const failed = db.prepare("UPDATE generation SET state=?,error_status=?,error_message=?,finished_at=? WHERE id=? AND state='running'")
  const expire = db.prepare("UPDATE generation SET state='interrupted',error_status=409,error_message='上次生成已中断，请重新生成。',finished_at=? WHERE state='running' AND created_at < ?")
  const pageRows = db.prepare(
    'SELECT id,template,copy,model,state,created_at,finished_at,error_message,layout_prompt,length(reference_type) > 0 AS has_reference FROM generation WHERE id < ? ORDER BY id DESC LIMIT ?',
  )
  const imageStatements = {
    reference: db.prepare('SELECT reference_type AS type, reference_bytes AS bytes FROM generation WHERE id = ? AND length(reference_type) > 0'),
    result: db.prepare('SELECT result_type AS type, result_bytes AS bytes FROM generation WHERE id = ? AND result_bytes IS NOT NULL'),
  }

  function expireOld(now) {
    expire.run(now, now - RUN_EXPIRY_MS)
  }

  return {
    begin(key, input, now = Date.now()) {
      expireOld(now)
      // Version 1 requires both reference columns. An empty pair represents text-only input.
      const type = input.mediaType ?? ''
      const bytes = input.reference ?? Buffer.alloc(0)
      const fields = [input.template, input.copy, input.model, type]
      if (!input.legacyRequest) fields.push(input.layout)
      const digest = createHash('sha256').update(JSON.stringify(fields)).update(bytes).digest('hex')
      const inserted = insert.get(key, digest, input.template, input.copy, input.model, type, bytes, input.layout, now)
      if (inserted) return { kind: 'created', id: inserted.id }
      const prior = existing.get(key)
      if (!prior || prior.fingerprint !== digest) return { kind: 'conflict' }
      return { kind: 'existing', id: prior.id, state: prior.state, status: prior.error_status, error: prior.error_message }
    },
    succeed(id, mediaType, bytes, now = Date.now()) {
      succeeded.run(mediaType, bytes, now, id)
    },
    fail(id, state, status, error, now = Date.now()) {
      failed.run(state, status, error, now, id)
    },
    list(before = Number.MAX_SAFE_INTEGER, now = Date.now()) {
      expireOld(now)
      const more = pageRows.all(before, PAGE_SIZE + 1)
      const items = more.slice(0, PAGE_SIZE).map(mapRecord)
      return { items, nextBefore: more.length > PAGE_SIZE ? items.at(-1).id : null }
    },
    image(id, kind) {
      return Object.hasOwn(imageStatements, kind) ? imageStatements[kind].get(id) : undefined
    },
    close() { db.close() },
  }
}
