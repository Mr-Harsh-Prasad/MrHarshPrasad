#!/usr/bin/env tsx
/**
 * CLI Seed Script
 * 
 * Run with: npm run db:seed
 * Uses the pooled DATABASE_URL for seeding data.
 */

import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { seedDatabase } from '../src/scripts/seed-core';
import * as schema from '../src/db/schema';

async function main() {
  console.log('🌱 Running seed script...');

  const pooledUrl = process.env.DATABASE_URL;
  if (!pooledUrl) {
    throw new Error('DATABASE_URL must be set');
  }

  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase() || 'admin@example.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123!ChangeMe';
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://your-domain.com';
  const siteTitle = process.env.NEXT_PUBLIC_SITE_URL ? 'Portfolio' : 'Mr Harsh Prasad | Portfolio';

  const sql = neon(pooledUrl, { fetchOptions: { cache: 'no-store' } });
  const db = drizzle(sql, { schema });

  await seedDatabase(db, {
    adminEmail,
    adminPassword,
    siteUrl,
    siteTitle,
  });

  console.log('\n📋 Next steps:');
  console.log('1. Start the development server: npm run dev');
  console.log('2. Visit http://localhost:3000/admin/login');
  console.log(`3. Login with: ${adminEmail} / ${adminPassword}`);
  console.log('4. IMMEDIATELY change the default password in Settings!');
}

main().catch((error) => {
  console.error('❌ Seeding failed:', error);
  process.exit(1);
});
