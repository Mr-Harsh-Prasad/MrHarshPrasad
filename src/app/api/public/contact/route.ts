import { requireDb } from '@/db';
import { contactMessages, siteSettings } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import { unstable_cache } from 'next/cache';

const db = requireDb();

const getContactInfoCached = unstable_cache(
  async () => {
    const settings = await db.query.siteSettings.findFirst();
    return {
      email: settings?.email || 'you@example.com',
      githubUrl: settings?.githubUrl || '',
      linkedinUrl: settings?.linkedinUrl || '',
      twitterUrl: settings?.twitterUrl || '',
    };
  },
  ['contact-info-public'],
  {
    tags: ['site-settings', 'portfolio-data'],
    revalidate: 3600,
  }
);

export async function GET() {
  try {
    const data = await getContactInfoCached();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Error fetching contact info:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch contact info' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, subject, message } = body;

    if (!name || !email || !message) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Invalid email address' },
        { status: 400 }
      );
    }

    await db.insert(contactMessages).values({
      name,
      email,
      subject: subject || 'Portfolio Contact',
      message,
    });

    return NextResponse.json({ success: true, message: 'Message sent successfully' });
  } catch (error) {
    console.error('Error sending message:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to send message' },
      { status: 500 }
    );
  }
}
