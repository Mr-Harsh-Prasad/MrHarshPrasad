import { auth } from '@/app/api/auth/[...nextauth]/route';
import { requireDb } from '@/db';
import { achievements } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { revalidateTag } from 'next/cache';

const db = requireDb();

const achievementUpdateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  issuer: z.string().max(200).optional(),
  description: z.string().optional(),
  imageUrl: z.string().url().optional().or(z.literal('')),
  credentialUrl: z.string().url().optional().or(z.literal('')),
  credentialId: z.string().max(100).optional(),
  issueDate: z.string().datetime().optional().nullable(),
  expiryDate: z.string().datetime().optional().nullable(),
  sortOrder: z.number().int().default(0).optional(),
  isVisible: z.boolean().default(true).optional(),
});

const CACHE_TAGS = ['achievements', 'portfolio-data'] as const;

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
    const achievement = await db.query.achievements.findFirst({
      where: eq(achievements.id, id),
    });

    if (!achievement) {
      return NextResponse.json({ success: false, error: 'Achievement not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: achievement });
  } catch (error) {
    console.error('Error fetching achievement:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch achievement' },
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
    const validated = achievementUpdateSchema.parse(body);

    const existing = await db.query.achievements.findFirst({
      where: eq(achievements.id, id),
    });

    if (!existing) {
      return NextResponse.json({ success: false, error: 'Achievement not found' }, { status: 404 });
    }

    const [result] = await db
      .update(achievements)
      .set({
        title: validated.title ?? existing.title,
        issuer: validated.issuer ?? existing.issuer,
        description: validated.description ?? existing.description,
        imageUrl: validated.imageUrl !== undefined ? validated.imageUrl : existing.imageUrl,
        credentialUrl: validated.credentialUrl !== undefined ? validated.credentialUrl : existing.credentialUrl,
        credentialId: validated.credentialId ?? existing.credentialId,
        issueDate: validated.issueDate ? new Date(validated.issueDate) : (validated.issueDate === null ? null : existing.issueDate),
        expiryDate: validated.expiryDate ? new Date(validated.expiryDate) : (validated.expiryDate === null ? null : existing.expiryDate),
        sortOrder: validated.sortOrder ?? existing.sortOrder,
        isVisible: validated.isVisible ?? existing.isVisible,
        updatedAt: new Date(),
      })
      .where(eq(achievements.id, id))
      .returning();

    invalidateCache();

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error('Error updating achievement:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues.map(e => e.message).join(', ') },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, error: 'Failed to update achievement' },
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
    await db.delete(achievements).where(eq(achievements.id, id));

    invalidateCache();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting achievement:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete achievement' },
      { status: 500 }
    );
  }
}
