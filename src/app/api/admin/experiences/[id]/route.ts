import { auth } from '@/app/api/auth/[...nextauth]/route';
import { requireDb } from '@/db';
import { experiences } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { revalidateTag } from 'next/cache';

const db = requireDb();

const experienceUpdateSchema = z.object({
  company: z.string().min(1).max(200).optional(),
  role: z.string().min(1).max(200).optional(),
  location: z.string().max(200).optional(),
  description: z.string().optional(),
  achievements: z.array(z.string()).default([]).optional(),
  techStack: z.array(z.string()).default([]).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional().nullable(),
  isCurrent: z.boolean().default(false).optional(),
  sortOrder: z.number().int().default(0).optional(),
  isVisible: z.boolean().default(true).optional(),
  companyLogoUrl: z.string().url().optional().or(z.literal('')),
  companyUrl: z.string().url().optional().or(z.literal('')),
});

const CACHE_TAGS = ['experiences', 'portfolio-data'] as const;

function invalidateCache() {
  CACHE_TAGS.forEach(tag => revalidateTag(tag, 'default'));
}

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const experience = await db.query.experiences.findFirst({
      where: eq(experiences.id, id),
    });

    if (!experience) {
      return NextResponse.json({ success: false, error: 'Experience not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: experience });
  } catch (error) {
    console.error('Error fetching experience:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch experience' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const validated = experienceUpdateSchema.parse(body);

    const existing = await db.query.experiences.findFirst({
      where: eq(experiences.id, id),
    });

    if (!existing) {
      return NextResponse.json({ success: false, error: 'Experience not found' }, { status: 404 });
    }

    const [result] = await db
      .update(experiences)
      .set({
        company: validated.company ?? existing.company,
        role: validated.role ?? existing.role,
        location: validated.location ?? existing.location,
        description: validated.description ?? existing.description,
        achievements: validated.achievements ?? existing.achievements,
        techStack: validated.techStack ?? existing.techStack,
        startDate: validated.startDate ? new Date(validated.startDate) : existing.startDate,
        endDate: validated.endDate ? new Date(validated.endDate) : (validated.endDate === null ? null : existing.endDate),
        isCurrent: validated.isCurrent ?? existing.isCurrent,
        sortOrder: validated.sortOrder ?? existing.sortOrder,
        isVisible: validated.isVisible ?? existing.isVisible,
        companyLogoUrl: validated.companyLogoUrl !== undefined ? validated.companyLogoUrl : existing.companyLogoUrl,
        companyUrl: validated.companyUrl !== undefined ? validated.companyUrl : existing.companyUrl,
        updatedAt: new Date(),
      })
      .where(eq(experiences.id, id))
      .returning();

    invalidateCache();

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error('Error updating experience:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues.map(e => e.message).join(', ') },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, error: 'Failed to update experience' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    await db.delete(experiences).where(eq(experiences.id, id));

    invalidateCache();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting experience:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete experience' },
      { status: 500 }
    );
  }
}
