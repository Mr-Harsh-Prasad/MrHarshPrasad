import { requireDb } from '@/db';
import { projects } from '@/db/schema';
import { eq, asc } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { unstable_cache } from 'next/cache';

const db = requireDb();

const getProjectsCached = unstable_cache(
  async () => {
    const data = await db.query.projects.findMany({
      where: eq(projects.isVisible, true),
      orderBy: [asc(projects.sortOrder), asc(projects.createdAt)],
    });
    return data;
  },
  ['projects-public'],
  {
    tags: ['projects', 'portfolio-data'],
    revalidate: 3600,
  }
);

export async function GET() {
  try {
    const data = await getProjectsCached();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Error fetching public projects:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch projects' },
      { status: 500 }
    );
  }
}
