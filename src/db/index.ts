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
 * Returns null if DATABASE_URL is not set (allows build to succeed without DB).
 */
function getDb(): Database | null {
  if (!_db) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      // Don't throw during build - return null to allow static generation
      // Runtime calls will fail gracefully with proper error handling
      return null;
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
 * Returns null if not configured (allows build to succeed without DB).
 */
function getDbUnpooled(): Database | null {
  if (!_dbUnpooled) {
    const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
    if (!url) {
      // Don't throw during build - return null
      return null;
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

/**
 * Safe database accessor that throws a helpful error if DB is not configured.
 * Use this in Server Actions and API routes where DB is required.
 */
function requireDb(): Database {
  const db = getDb();
  if (!db) {
    throw new Error(
      'Database not configured. Please set DATABASE_URL environment variable. ' +
      'For Vercel: add DATABASE_URL (pooled) in Project Settings → Environment Variables.'
    );
  }
  return db;
}

/**
 * Safe unpooled database accessor for migrations/seeding.
 */
function requireDbUnpooled(): Database {
  const db = getDbUnpooled();
  if (!db) {
    throw new Error(
      'Database not configured for migrations. Please set DATABASE_URL_UNPOOLED (or DATABASE_URL) environment variable.'
    );
  }
  return db;
}

// Export a proxy that initializes on first use with proper typing
// Returns null during build if DATABASE_URL is not set
const createDbProxy = (getter: () => Database | null) => 
  new Proxy({} as Record<string, unknown>, {
    get(_target, prop, receiver) {
      const dbInstance = getter();
      if (!dbInstance) {
        // During build without DB, throw when DB methods are accessed
        if (typeof prop === 'string' && (
          prop === 'query' || prop === 'select' || prop === 'insert' || 
          prop === 'update' || prop === 'delete' || prop === 'execute'
        )) {
          throw new Error(
            'Database not configured. Set DATABASE_URL environment variable.'
          );
        }
        // Allow access to non-DB properties (like Symbol.toStringTag)
        return undefined;
      }
      return Reflect.get(dbInstance, prop, receiver);
    },
  });

export const db = createDbProxy(getDb);
export const dbUnpooled = createDbProxy(getDbUnpooled);

// Export safe accessors for runtime use
export { requireDb, requireDbUnpooled };
export * from './schema';
