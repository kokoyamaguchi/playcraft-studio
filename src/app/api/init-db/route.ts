import { NextResponse } from 'next/server';
import { initializeSchema } from '@/lib/db';

export async function POST() {
  try {
    await initializeSchema();
    return NextResponse.json({ success: true, message: 'Database schema initialized' });
  } catch (error) {
    console.error('Failed to initialize database schema:', error);
    return NextResponse.json(
      { error: 'Failed to initialize database', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
