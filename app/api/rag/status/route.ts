import { NextResponse } from 'next/server';
import { initializePinecone } from '@/lib/rag';

export async function GET() {
  try {
    // Check environment variables
    const envCheck = {
      GROQ_API_KEY: !!process.env.GROQ_API_KEY,
      PINECONE_API_KEY: !!process.env.PINECONE_API_KEY,
      PINECONE_INDEX_NAME: !!process.env.PINECONE_INDEX_NAME,
      PINECONE_HOST: !!process.env.PINECONE_HOST,
      OPENAI_API_KEY: !!process.env.OPENAI_API_KEY,
      HUGGINGFACE_API_KEY: !!process.env.HUGGINGFACE_API_KEY,
    };

    // Check Pinecone connection
    let pineconeStatus = 'disconnected';
    let indexStats = null;
    let error = null;

    try {
      const { index } = await initializePinecone();
      const stats = await index.describeIndexStats();
      pineconeStatus = 'connected';
      indexStats = stats;
    } catch (err) {
      error = err instanceof Error ? err.message : 'Unknown error';
      pineconeStatus = 'error';
    }

    return NextResponse.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      environment: envCheck,
      pinecone: {
        status: pineconeStatus,
        indexStats,
        error
      },
      endpoints: {
        upload: '/api/documents/upload',
        list: '/api/documents/list',
        delete: '/api/documents/delete',
        query: '/api/rag',
        chat: '/api/chat'
      }
    });
  } catch (error) {
    console.error('Status check error:', error);
    return NextResponse.json(
      { 
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}