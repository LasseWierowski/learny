import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import * as schema from './schema'

declare global {
  // eslint-disable-next-line no-var
  var _pg: ReturnType<typeof postgres> | undefined
}

const sql = global._pg ?? postgres(process.env.DATABASE_URL!, { prepare: false })
if (process.env.NODE_ENV !== 'production') global._pg = sql

export const db = drizzle(sql, { schema })
