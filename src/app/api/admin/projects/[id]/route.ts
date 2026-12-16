import { auth } from '@/app/api/auth/[...nextauth]/route';
import { requireDb } from '@/db';
import { projects } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { revalidateTag } from 'next/cache';

const db = requireDb();

const projectUpdateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  slug: z.string().min(1).max(200).regex(/^[a-z0-9-]+$/).optional(),
  description: z.string().min(1).optional(),
  shortDescription: z.string().max(300).optional(),
  imageUrl: z.string().url().optional().or(z.literal('')),
  thumbnailUrl: z.string().url().optional().or(z.literal('')),
  techStack: z.array(z.string()).default([]).optional(),
  liveLink: z.string().url().optional().or(z.literal('')),
  githubLink: z.string().url().optional().or(z.literal('')),
  demoVideoUrl: z.string().url().optional().or(z.literal('')),
  sortOrder: z.number().int().default(0).optional(),
  isVisible: z.boolean().default(true).optional(),
  isFeatured: z.boolean().default(false).optional(),
  startDate: z.string().datetime().optional().nullable(),
  endDate: z.string().datetime().optional().nullable(),
});

const CACHE_TAGS = ['projects', 'portfolio-data'] as const;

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
    const project = await db.query.projects.findFirst({
      where: eq(projects.id, id),
    });

    if (!project) {
      return NextResponse.json({ success: false, error: 'Project not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: project });
  } catch (error) {
    console.error('Error fetching project:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch project' },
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
    const validated = projectUpdateSchema.parse(body);

    // Check if project exists
    const existing = await db.query.projects.findFirst({
      where: eq(projects.id, id),
    });

    if (!existing) {
      return NextResponse.json({ success: false, error: 'Project not found' }, { status: 404 });
    }

    // Check slug uniqueness if changed
    if (validated.slug && validated.slug !== existing.slug) {
      const slugExists = await db.query.projects.findFirst({
        where: eq(projects.slug, validated.slug),
      });
      if (slugExists) {
        return NextResponse.json({ success: false, error: 'A project with this slug already exists' }, { status: 400 });
      }
    }

    const [result] = await db
      .update(projects)
      .set({
        title: validated.title ?? existing.title,
        slug: validated.slug ?? existing.slug,
        description: validated.description ?? existing.description,
        shortDescription: validated.shortDescription ?? existing.shortDescription,
        imageUrl: validated.imageUrl !== undefined ? validated.imageUrl : existing.imageUrl,
        thumbnailUrl: validated.thumbnailUrl !== undefined ? validated.thumbnailUrl : existing.thumbnailUrl,
        techStack: validated.techStack ?? existing.techStack,
        liveLink: validated.liveLink !== undefined ? validated.liveLink : existing.liveLink,
        githubLink: validated.githubLink !== undefined ? validated.githubLink : existing.githubLink,
        demoVideoUrl: validated.demoVideoUrl !== undefined ? validated.demoVideoUrl : existing.demoVideoUrl,
        sortOrder: validated.sortOrder ?? existing.sortOrder,
        isVisible: validated.isVisible ?? existing.isVisible,
        isFeatured: validated.isFeatured ?? existing.isFeatured,
        startDate: validated.startDate ? new Date(validated.startDate) : (validated.startDate === null ? null : existing.startDate),
        endDate: validated.endDate ? new Date(validated.endDate) : (validated.endDate === null ? null : existing.endDate),
        updatedAt: new Date(),
      })
      .where(eq(projects.id, id))
      .returning();

    invalidateCache();

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error('Error updating project:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues.map(e => e.message).join(', ') },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, error: 'Failed to update project' },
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
    await db.delete(projects).where(eq(projects.id, id));

    invalidateCache();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting project:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete project' },
      { status: 500 }
    );
  }
}
