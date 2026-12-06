import { mkdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import type { IncomingMessage } from 'node:http'
import type { Plugin, PreviewServer, ViteDevServer } from 'vite'
import { isExerciseValue } from '../src/data/exerciseValues.ts'

async function readValues(request: IncomingMessage) {
  let body = ''
  request.setEncoding('utf8')
  for await (const chunk of request) {
    body += chunk
    if (body.length > 16_384) return
  }

  try {
    const values: unknown = JSON.parse(body)
    if (!values || typeof values !== 'object' || Array.isArray(values)) return
    const entries = Object.entries(values)
    if (entries.every(([key, value]) => isExerciseValue(key, value))) {
      return entries as [string, number][]
    }
  } catch {
    return
  }
}

export function exerciseStorage(databasePath = join(homedir(), '.training-plan', 'training.sqlite')): Plugin {
  const configure = async (server: ViteDevServer | PreviewServer) => {
    const { DatabaseSync } = await import('node:sqlite')
    mkdirSync(dirname(databasePath), { recursive: true, mode: 0o700 })
    const db = new DatabaseSync(databasePath)
    db.exec(`
      PRAGMA busy_timeout = 1000;
      CREATE TABLE IF NOT EXISTS exercise_values (
        key TEXT PRIMARY KEY,
        value INTEGER NOT NULL
      );
    `)
    const select = db.prepare('SELECT key, value FROM exercise_values')
    const insert = db.prepare('INSERT OR IGNORE INTO exercise_values (key, value) VALUES (?, ?)')
    const upsert = db.prepare(`
      INSERT INTO exercise_values (key, value) VALUES (?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value
    `)
    const endpoint = `${server.config.base}api/exercise-values`

    server.httpServer?.once('close', () => db.close())
    server.middlewares.use(async (request, response, next) => {
      if (request.url !== endpoint) return next()

      response.setHeader('Cache-Control', 'no-store')
      try {
        if (request.method === 'POST' || request.method === 'PUT') {
          const entries = request.headers['content-type'] === 'application/json' && await readValues(request)
          if (!entries) {
            response.writeHead(400).end()
            return
          }

          const statement = request.method === 'POST' ? insert : upsert
          db.exec('BEGIN')
          try {
            for (const [key, value] of entries) statement.run(key, value)
            db.exec('COMMIT')
          } catch (error) {
            db.exec('ROLLBACK')
            throw error
          }
          if (request.method === 'PUT') {
            response.writeHead(204).end()
            return
          }
        } else if (request.method !== 'GET') {
          response.writeHead(405, { Allow: 'GET, POST, PUT' }).end()
          return
        }

        const values = Object.fromEntries(select.all().map(({ key, value }) => [key, value]))
        response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(values))
      } catch (error) {
        server.config.logger.error(`Exercise database request failed: ${String(error)}`)
        response.writeHead(500).end()
      }
    })
  }

  return { name: 'exercise-storage', configureServer: configure, configurePreviewServer: configure }
}
