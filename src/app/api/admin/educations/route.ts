import { auth } from '@/app/api/auth/[...nextauth]/route';
import { requireDb } from '@/db';
import { educations } from '@/db/schema';
import { eq, desc, asc, count } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { revalidateTag } from 'next/cache';

const db = requireDb();

const educationSchema = z.object({
  institution: z.string().min(1).max(200),
  degree: z.string().min(1).max(200),
  fieldOfStudy: z.string().max(200).optional(),
  location: z.string().max(200).optional(),
  description: z.string().optional(),
  achievements: z.array(z.string()).default([]),
  startDate: z.string().datetime(),
  endDate: z.string().datetime().optional().nullable(),
  isCurrent: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
  isVisible: z.boolean().default(true),
  institutionLogoUrl: z.string().url().optional().or(z.literal('')),
  institutionUrl: z.string().url().optional().or(z.literal('')),
  grade: z.string().max(50).optional(),
});

const CACHE_TAGS = ['educations', 'portfolio-data'] as const;

function invalidateCache() {
  CACHE_TAGS.forEach(tag => revalidateTag(tag, 'default'));
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const includeHidden = searchParams.get('includeHidden') === 'true';

    const offset = (page - 1) * limit;
    const where = includeHidden ? undefined : eq(educations.isVisible, true);

    const [data, totalResult] = await Promise.all([
      db.query.educations.findMany({
        where,
        orderBy: [desc(educations.startDate), asc(educations.sortOrder)],
        limit,
        offset,
      }),
      db.select({ count: count() }).from(educations).where(where),
    ]);

    return NextResponse.json({
      success: true,
      data,
      total: totalResult[0]?.count || 0,
      page,
      limit,
      totalPages: Math.ceil((totalResult[0]?.count || 0) / limit),
    });
  } catch (error) {
    console.error('Error fetching educations:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch educations' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validated = educationSchema.parse(body);

    const [result] = await db.insert(educations).values({
      ...validated,
      startDate: new Date(validated.startDate),
      endDate: validated.endDate ? new Date(validated.endDate) : null,
    }).returning();

    invalidateCache();

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error('Error creating education:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues.map(e => e.message).join(', ') },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, error: 'Failed to create education' },
      { status: 500 }
    );
  }
}
