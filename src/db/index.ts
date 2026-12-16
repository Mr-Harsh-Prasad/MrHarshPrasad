import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

type Database = ReturnType<typeof drizzle<typeof schema>>;

// Lazy initialization to ensure env vars are loaded
let _db: Database | null = null;
let _dbUnpooled: Database | null = null;

/**
 * Get the primary database connection (pooled for serverless runtime queries).
 * Uses DATABASE_URL which should be a Neon pooled connection string (-pooler endpoint).
 */
function getDb(): Database {
  if (!_db) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error('DATABASE_URL environment variable is not set');
    }
    const sql = neon(url, {
      // Neon HTTP driver options for serverless safety
      fetchOptions: {
        cache: 'no-store',
      },
    });
    _db = drizzle(sql, { schema });
  }
  return _db;
}

/**
 * Get the unpooled database connection (for migrations, schema pushes, seeding).
 * Uses DATABASE_URL_UNPOOLED if set, otherwise falls back to DATABASE_URL.
 * This should be a direct (non-pooled) Neon connection string.
 */
function getDbUnpooled(): Database {
  if (!_dbUnpooled) {
    const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
    if (!url) {
      throw new Error('DATABASE_URL_UNPOOLED or DATABASE_URL environment variable is not set');
    }
    const sql = neon(url, {
      fetchOptions: {
        cache: 'no-store',
      },
    });
    _dbUnpooled = drizzle(sql, { schema });
  }
  return _dbUnpooled;
}

// Export a proxy that initializes on first use with proper typing
export const db = new Proxy({} as Database, {
  get(target, prop, receiver) {
    const dbInstance = getDb();
    return Reflect.get(dbInstance, prop, receiver);
  },
}) as Database;

// Export unpooled client for migrations/seeding
export const dbUnpooled = new Proxy({} as Database, {
  get(target, prop, receiver) {
    const dbInstance = getDbUnpooled();
    return Reflect.get(dbInstance, prop, receiver);
  },
}) as Database;

export * from './schema';
