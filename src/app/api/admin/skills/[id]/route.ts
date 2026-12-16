import { auth } from '@/app/api/auth/[...nextauth]/route';
import { requireDb } from '@/db';
import { skills } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { revalidateTag } from 'next/cache';

const db = requireDb();

const skillUpdateSchema = z.object({
  category: z.string().min(1).max(100).optional(),
  skillList: z.array(z.string()).default([]).optional(),
  icon: z.string().max(100).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  sortOrder: z.number().int().default(0).optional(),
  isVisible: z.boolean().default(true).optional(),
});

const CACHE_TAGS = ['skills', 'portfolio-data'] as const;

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
    const skill = await db.query.skills.findFirst({
      where: eq(skills.id, id),
    });

    if (!skill) {
      return NextResponse.json({ success: false, error: 'Skill not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: skill });
  } catch (error) {
    console.error('Error fetching skill:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch skill' },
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
    const validated = skillUpdateSchema.parse(body);

    const existing = await db.query.skills.findFirst({
      where: eq(skills.id, id),
    });

    if (!existing) {
      return NextResponse.json({ success: false, error: 'Skill not found' }, { status: 404 });
    }

    const [result] = await db
      .update(skills)
      .set({
        category: validated.category ?? existing.category,
        skillList: validated.skillList ?? existing.skillList,
        icon: validated.icon ?? existing.icon,
        color: validated.color ?? existing.color,
        sortOrder: validated.sortOrder ?? existing.sortOrder,
        isVisible: validated.isVisible ?? existing.isVisible,
        updatedAt: new Date(),
      })
      .where(eq(skills.id, id))
      .returning();

    invalidateCache();

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error('Error updating skill:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues.map(e => e.message).join(', ') },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, error: 'Failed to update skill' },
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
    await db.delete(skills).where(eq(skills.id, id));

    invalidateCache();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting skill:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete skill' },
      { status: 500 }
    );
  }
}
