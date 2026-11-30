import { NextRequest, NextResponse } from 'next/server';
import { getGenerationById } from '@/lib/db';

// Get a generation by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    const generation = await getGenerationById(id);
    
    if (!generation) {
      return NextResponse.json(
        { error: 'Generation not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ generation });
  } catch (error) {
    console.error('Failed to fetch generation:', error);
    return NextResponse.json(
      { error: 'Failed to fetch generation', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
