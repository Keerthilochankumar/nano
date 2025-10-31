import { NextResponse } from 'next/server';
import { listDocuments } from '@/lib/rag';

export async function GET() {
  try {
    const result = await listDocuments();
    
    return NextResponse.json({
      success: true,
      documents: result.documents
    });
  } catch (error) {
    console.error('List documents error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to list documents',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}