import { auth } from '@/app/api/auth/[...nextauth]/route';
import { resetDatabase } from '@/actions';
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const result = await resetDatabase();
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error resetting database:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to reset database';
    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    );
  }
}
