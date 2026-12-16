import { auth } from '@/app/api/auth/[...nextauth]/route';
import { requireDb } from '@/db';
import { educations } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { revalidateTag } from 'next/cache';

const db = requireDb();

const educationUpdateSchema = z.object({
  institution: z.string().min(1).max(200).optional(),
  degree: z.string().min(1).max(200).optional(),
  fieldOfStudy: z.string().max(200).optional(),
  location: z.string().max(200).optional(),
  description: z.string().optional(),
  achievements: z.array(z.string()).default([]).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional().nullable(),
  isCurrent: z.boolean().default(false).optional(),
  sortOrder: z.number().int().default(0).optional(),
  isVisible: z.boolean().default(true).optional(),
  institutionLogoUrl: z.string().url().optional().or(z.literal('')),
  institutionUrl: z.string().url().optional().or(z.literal('')),
  grade: z.string().max(50).optional(),
});

const CACHE_TAGS = ['educations', 'portfolio-data'] as const;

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
    const education = await db.query.educations.findFirst({
      where: eq(educations.id, id),
    });

    if (!education) {
      return NextResponse.json({ success: false, error: 'Education not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: education });
  } catch (error) {
    console.error('Error fetching education:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch education' },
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
    const validated = educationUpdateSchema.parse(body);

    const existing = await db.query.educations.findFirst({
      where: eq(educations.id, id),
    });

    if (!existing) {
      return NextResponse.json({ success: false, error: 'Education not found' }, { status: 404 });
    }

    const [result] = await db
      .update(educations)
      .set({
        institution: validated.institution ?? existing.institution,
        degree: validated.degree ?? existing.degree,
        fieldOfStudy: validated.fieldOfStudy ?? existing.fieldOfStudy,
        location: validated.location ?? existing.location,
        description: validated.description ?? existing.description,
        achievements: validated.achievements ?? existing.achievements,
        startDate: validated.startDate ? new Date(validated.startDate) : existing.startDate,
        endDate: validated.endDate ? new Date(validated.endDate) : (validated.endDate === null ? null : existing.endDate),
        isCurrent: validated.isCurrent ?? existing.isCurrent,
        sortOrder: validated.sortOrder ?? existing.sortOrder,
        isVisible: validated.isVisible ?? existing.isVisible,
        institutionLogoUrl: validated.institutionLogoUrl !== undefined ? validated.institutionLogoUrl : existing.institutionLogoUrl,
        institutionUrl: validated.institutionUrl !== undefined ? validated.institutionUrl : existing.institutionUrl,
        grade: validated.grade ?? existing.grade,
        updatedAt: new Date(),
      })
      .where(eq(educations.id, id))
      .returning();

    invalidateCache();

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error('Error updating education:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues.map(e => e.message).join(', ') },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, error: 'Failed to update education' },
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
    await db.delete(educations).where(eq(educations.id, id));

    invalidateCache();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting education:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete education' },
      { status: 500 }
    );
  }
}
