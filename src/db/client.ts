import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

export const DEFAULT_DEV_DATABASE_URL = 'postgres://auc:auc_dev_password@127.0.0.1:5544/auc';

export function databaseUrl(): string {
  return process.env.DATABASE_URL ?? DEFAULT_DEV_DATABASE_URL;
}

let pool: Pool | undefined;

export function getPool(): Pool {
  if (!pool) {
    pool = new Pool({ connectionString: databaseUrl(), max: 10 });
    pool.on('error', (error) => {
      console.warn('[db] idle client error:', error instanceof Error ? error.message : error);
    });
  }
  return pool;
}

export const db = drizzle(getPool(), { schema });

export async function closePool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = undefined;
  }
}