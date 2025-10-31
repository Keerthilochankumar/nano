import { NextRequest, NextResponse } from 'next/server';
import { processAndUploadDocument } from '@/lib/rag';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const files = formData.getAll('files') as File[];
    
    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: 'No files provided' },
        { status: 400 }
      );
    }

    const results = [];
    
    for (const file of files) {
      console.log(`Processing file: ${file.name}, size: ${file.size}, type: ${file.type}`);
      
      if (file.size === 0) {
        results.push({
          filename: file.name,
          success: false,
          error: 'Empty file'
        });
        continue;
      }

      // Check file size (10MB limit)
      const maxSize = 10 * 1024 * 1024; // 10MB in bytes
      if (file.size > maxSize) {
        results.push({
          filename: file.name,
          success: false,
          error: `File size (${(file.size / 1024 / 1024).toFixed(2)}MB) exceeds the 10MB limit`
        });
        continue;
      }

      // Validate file type
      const allowedTypes = [
        'text/plain',
        'text/markdown', 
        'application/json',
        'application/pdf',
        'text/csv',
        'application/rtf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ];
      
      const allowedExtensions = [
        '.txt', '.md', '.json', '.pdf', '.csv', '.rtf', '.doc', '.docx'
      ];
      
      const hasValidType = allowedTypes.includes(file.type);
      const hasValidExtension = allowedExtensions.some(ext => file.name.toLowerCase().endsWith(ext));
      
      if (!hasValidType && !hasValidExtension) {
        results.push({
          filename: file.name,
          success: false,
          error: 'Unsupported file type. Supported formats: .txt, .md, .json, .pdf, .csv, .rtf, .doc, .docx'
        });
        continue;
      }

      try {
        const result = await processAndUploadDocument(file);
        results.push({
          filename: file.name,
          ...result
        });
      } catch (error) {
        console.error(`Error processing ${file.name}:`, error);
        results.push({
          filename: file.name,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    const successCount = results.filter(r => r.success).length;
    const totalChunks = results.reduce((sum, r) => sum + (r.chunksUploaded || 0), 0);

    return NextResponse.json({
      success: true,
      message: `Processed ${successCount}/${files.length} files successfully`,
      totalChunks,
      results
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to process files',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}