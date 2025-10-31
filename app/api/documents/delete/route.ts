import { NextRequest, NextResponse } from 'next/server';
import { deleteDocument } from '@/lib/rag';

export async function DELETE(request: NextRequest) {
  try {
    const { filename } = await request.json();
    
    if (!filename) {
      return NextResponse.json(
        { error: 'Filename is required' },
        { status: 400 }
      );
    }

    const result = await deleteDocument(filename);
    
    if (result.success) {
      return NextResponse.json({
        success: true,
        message: `Document "${filename}" deleted successfully`
      });
    } else {
      return NextResponse.json(
        { error: result.error },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Delete document error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to delete document',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}