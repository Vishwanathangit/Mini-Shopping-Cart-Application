import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from '../database/schema';
import { env } from './env';

const requiresSsl =
  env.NODE_ENV === 'production' || env.DATABASE_URL.includes('supabase');

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  ssl: requiresSsl ? { rejectUnauthorized: false } : undefined,
});

export const db = drizzle(pool, { schema });

export type Database = typeof db;
