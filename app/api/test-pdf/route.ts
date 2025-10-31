import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    if (!file.type.includes('pdf') && !file.name.toLowerCase().endsWith('.pdf')) {
      return NextResponse.json(
        { error: 'File must be a PDF' },
        { status: 400 }
      );
    }

    console.log(`Testing PDF: ${file.name}, size: ${file.size}`);

    // Test PDF processing
    const arrayBuffer = await file.arrayBuffer();
    
    // Method 1: Try pdfjs-dist
    let pdfjsResult = null;
    try {
      const pdfjsLib = await import('pdfjs-dist');
      
      const pdf = await pdfjsLib.getDocument({
        data: new Uint8Array(arrayBuffer),
        useSystemFonts: true,
      }).promise;
      
      let text = '';
      for (let pageNum = 1; pageNum <= Math.min(pdf.numPages, 3); pageNum++) {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item: any) => item.str)
          .join(' ');
        text += pageText + '\n';
      }
      
      pdfjsResult = {
        success: true,
        pages: pdf.numPages,
        textLength: text.length,
        preview: text.substring(0, 200) + (text.length > 200 ? '...' : '')
      };
    } catch (error) {
      pdfjsResult = {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }

    // Method 2: Try simple extraction
    let simpleResult = null;
    try {
      const buffer = Buffer.from(arrayBuffer);
      const pdfString = buffer.toString('latin1');
      
      // Look for text in parentheses (common PDF text encoding)
      const textMatches = pdfString.match(/\(([^)]+)\)/g);
      let extractedText = '';
      
      if (textMatches) {
        extractedText = textMatches
          .map(match => match.replace(/^\(|\)$/g, ''))
          .filter(text => text.length > 2)
          .join(' ');
      }
      
      simpleResult = {
        success: extractedText.length > 0,
        textLength: extractedText.length,
        preview: extractedText.substring(0, 200) + (extractedText.length > 200 ? '...' : '')
      };
    } catch (error) {
      simpleResult = {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }

    return NextResponse.json({
      filename: file.name,
      size: file.size,
      type: file.type,
      methods: {
        pdfjs: pdfjsResult,
        simple: simpleResult
      }
    });
  } catch (error) {
    console.error('PDF test error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to test PDF',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}