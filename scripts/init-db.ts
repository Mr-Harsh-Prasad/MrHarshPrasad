#!/usr/bin/env tsx
/**
 * Database Initialization Script
 * 
 * This script ensures the database schema exists and creates default data.
 * It can be run:
 * - Manually: `npx tsx scripts/init-db.ts`
 * - Via admin "Initialize Database" button
 * 
 * It's idempotent - safe to run multiple times.
 * 
 * NOTE: This script should NOT run during Vercel build.
 * It's intended for manual execution or admin-triggered initialization.
 */

import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { migrate } from 'drizzle-orm/neon-http/migrator';
import * as fs from 'fs';
import * as path from 'path';
import * as schema from '../src/db/schema';

async function initDatabase() {
  console.log('🔧 Initializing database...');

  // Use unpooled connection for migrations
  const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!url) {
    console.error('❌ DATABASE_URL or DATABASE_URL_UNPOOLED must be set');
    console.error('   Set these in your .env.local or Vercel Environment Variables');
    process.exit(1);
  }

  const sql = neon(url, { fetchOptions: { cache: 'no-store' } });
  const db = drizzle(sql, { schema });

  try {
    // Check if migrations folder exists
    const migrationsDir = path.join(process.cwd(), 'drizzle');
    if (!fs.existsSync(migrationsDir)) {
      console.log('⚠️  No migrations found. Run `npm run db:generate` first.');
      process.exit(1);
    }

    // Run migrations
    console.log('📦 Running migrations...');
    await migrate(db, { migrationsFolder: migrationsDir });
    console.log('✅ Migrations completed');

    // Now use the regular (pooled) client for seeding
    const pooledUrl = process.env.DATABASE_URL;
    if (!pooledUrl) {
      throw new Error('DATABASE_URL must be set for seeding');
    }

    const pooledSql = neon(pooledUrl, { fetchOptions: { cache: 'no-store' } });
    const pooledDb = drizzle(pooledSql, { schema });

    // Import schema and seed functions dynamically
    const { seedDatabase } = await import('../src/scripts/seed-core');
    
    const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase() || 'admin@example.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123!ChangeMe';
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://your-domain.com';
    const siteTitle = 'Portfolio';
    
    await seedDatabase(pooledDb, {
      adminEmail,
      adminPassword,
      siteUrl,
      siteTitle,
    });

    console.log('\n🎉 Database initialization completed successfully!');
    console.log('   You can now start the dev server: npm run dev');
    console.log('   Admin login: http://localhost:3000/admin/login');

  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    process.exit(1);
  }
}

initDatabase();
