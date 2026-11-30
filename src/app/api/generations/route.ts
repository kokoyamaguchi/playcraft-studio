import { NextRequest, NextResponse } from 'next/server';
import { getGenerationsByUser } from '@/lib/db';

// Get all generations for a user
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || 'test-user';
    
    const generations = await getGenerationsByUser(userId);
    
    return NextResponse.json({ generations });
  } catch (error) {
    console.error('Failed to fetch generations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch generations', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
