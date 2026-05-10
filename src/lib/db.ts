import { Pool } from 'pg'

// This module imports a Node.js-only package and must never be imported from
// a 'use client' component. Next.js will error at build time if it is.
if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is not set')
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
})

export async function query<T extends object = Record<string, unknown>>(
  sql: string,
  params?: unknown[],
): Promise<T[]> {
  const { rows } = await pool.query<T>(sql, params)
  return rows
}
