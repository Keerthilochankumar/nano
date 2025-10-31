import { NextRequest, NextResponse } from 'next/server';
import { queryRAG, buildRAGContext, createRAGSystemPrompt } from '../../../lib/rag';

export async function POST(request: NextRequest) {
  try {
    const { query, topK = 5 } = await request.json();

    if (!query) {
      return NextResponse.json(
        { error: 'Query is required' },
        { status: 400 }
      );
    }

    // Query the RAG system
    const ragResult = await queryRAG(query, topK);
    const { context, sources } = buildRAGContext(ragResult);
    const systemPrompt = createRAGSystemPrompt(context);

    return NextResponse.json({
      success: true,
      context,
      sources,
      systemPrompt,
      matchCount: ragResult.matches.length,
      matches: ragResult.matches.map(match => ({
        id: match.id,
        score: match.score,
        text: match.metadata.text,
        source: match.metadata.source,
      })),
    });
  } catch (error) {
    console.error('RAG API error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to process RAG query',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'RAG API is running',
    endpoints: {
      POST: '/api/rag - Query the knowledge base'
    }
  });
}