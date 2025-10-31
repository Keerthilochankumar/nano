# Custom RAG System with Multi-File Upload

This application features a comprehensive RAG (Retrieval-Augmented Generation) system with multi-file upload capabilities, document management, and seamless integration with your existing Pinecone setup.

## 🚀 Features

- **Multi-File Upload**: Support for PDF, Word, CSV, RTF, Markdown, JSON, and text files (up to 10MB each)
- **Advanced Document Processing**: Automatic text extraction from various file formats including PDF parsing
- **Enhanced Embeddings**: Multiple embedding providers (OpenAI, Hugging Face, enhanced fallback)
- **Smart Chunking**: Automatic text chunking with configurable overlap for optimal retrieval
- **Document Management**: View, organize, and delete documents with file size and type information
- **RAG Dashboard**: Complete interface for managing your knowledge base with system status monitoring
- **Real-time Testing**: Built-in RAG testing interface with similarity scores
- **Chat Integration**: Toggle RAG on/off in the main chat interface
- **Source Citation**: AI responses include source citations with document references

## 📋 Prerequisites

1. **Pinecone Account**: Your index is already configured
2. **Groq API Key**: For LLM inference
3. **Hugging Face Account** (optional): For better embeddings

## ⚙️ Environment Setup

Your environment is already configured with:

## 🛠️ Quick Start

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Initialize Your Pinecone Index

```bash
npx tsx scripts/setup-pinecone.ts
```

This will:
- Connect to your existing Pinecone index
- Add sample documents for testing
- Verify the connection

### 3. Start the Application

```bash
pnpm dev
```

### 4. Access the RAG Dashboard

Visit `http://localhost:3000/rag-test` to access the full RAG dashboard.

## 📚 Using the RAG System

### RAG Dashboard (`/rag-test`)

The dashboard has three main sections:

#### 1. Upload Documents
- **Drag & Drop**: Drop files directly onto the upload area
- **Browse Files**: Click to select files from your computer
- **Supported Formats**: .txt, .md, .json, .pdf, .csv, .rtf, .doc, .docx files
- **File Size Limit**: Up to 10MB per file
- **Batch Upload**: Upload multiple files simultaneously
- **Progress Tracking**: Real-time upload progress and results
- **Advanced Processing**: Automatic text extraction from PDFs and Word documents

#### 2. Manage Library
- **View Documents**: See all uploaded documents with metadata
- **Document Stats**: View chunk count, upload date, and file type
- **Delete Documents**: Remove documents from your knowledge base
- **Refresh**: Update the document list

#### 3. Test RAG
- **Query Interface**: Test RAG queries directly
- **Results Display**: View matching documents with scores
- **Context Preview**: See the context that will be sent to the LLM
- **Source Information**: View source documents for each match

### Chat Integration

In the main chat interface (`/`):
1. Toggle "Knowledge Search" to enable RAG
2. Ask questions related to your uploaded documents
3. The AI will provide contextual answers with source citations

## 🔧 API Endpoints

### Document Management

- `POST /api/documents/upload` - Upload multiple files
- `GET /api/documents/list` - List all documents
- `DELETE /api/documents/delete` - Delete a document

### RAG Queries

- `POST /api/rag` - Direct RAG query
- `POST /api/chat` - Chat with optional RAG integration

## 📁 File Structure

```
├── lib/
│   ├── rag.ts                 # Core RAG functionality
│   └── hooks/
│       ├── use-rag.ts         # RAG query hook
│       └── use-documents.ts   # Document management hook
├── components/
│   ├── rag-dashboard.tsx      # Main dashboard
│   ├── document-upload.tsx    # File upload interface
│   ├── document-manager.tsx   # Document management
│   ├── rag-test.tsx          # RAG testing interface
│   └── rag-toggle.tsx        # Chat toggle component
├── app/api/
│   ├── documents/            # Document API routes
│   └── rag/                  # RAG API routes
└── scripts/
    └── setup-pinecone.ts     # Pinecone initialization
```

## 🎯 Advanced Usage

### Custom Document Processing

```typescript
import { processAndUploadDocument } from '@/lib/rag';

// Upload with custom chunking
const result = await processAndUploadDocument(
  file,
  1500, // chunk size
  300   // overlap
);
```

### Programmatic Document Upload

```typescript
import { generateEmbedding, initializePinecone } from '@/lib/rag';

const { index } = await initializePinecone();

const embedding = await generateEmbedding("Your text content");
await index.upsert([{
  id: 'custom-doc-id',
  values: embedding,
  metadata: {
    text: "Your text content",
    source: "Custom Source",
    filename: "custom.txt",
    // ... other metadata
  }
}]);
```

### Custom RAG Queries

```typescript
import { queryRAG, buildRAGContext } from '@/lib/rag';

const result = await queryRAG("Your query", 10); // Top 10 results
const { context, sources } = buildRAGContext(result);
```

## 🔍 Document Processing Details

### Supported File Types
- **Text Files** (`.txt`): Plain text documents
- **Markdown** (`.md`): Markdown formatted documents  
- **JSON** (`.json`): JSON data files
- **PDF Files** (`.pdf`): Portable Document Format files with text extraction
- **CSV Files** (`.csv`): Comma-separated values data files
- **RTF Files** (`.rtf`): Rich Text Format documents
- **Word Documents** (`.doc`, `.docx`): Microsoft Word documents

### Chunking Strategy
- **Default Chunk Size**: 1000 characters (configurable)
- **Overlap**: 200 characters (configurable)
- **Smart Splitting**: Preserves sentence boundaries when possible
- **File Size Limit**: 10MB maximum per file
- **Text Truncation**: Long texts are truncated to 8000 characters for embedding processing

### Metadata Structure
Each document chunk includes:
- `filename`: Original file name
- `source`: Display name for citations
- `chunkIndex`: Position in the document
- `totalChunks`: Total chunks for the document
- `fileType`: MIME type
- `fileSize`: Original file size in bytes
- `uploadedAt`: Upload timestamp

### Embedding Providers
The system supports multiple embedding providers with automatic fallback:

1. **OpenAI Embeddings** (Primary)
   - Model: `text-embedding-3-small`
   - Dimensions: 1536 (auto-adjusted to match your index)
   - Requires: `OPENAI_API_KEY`

2. **Hugging Face Transformers** (Secondary)
   - Model: `sentence-transformers/all-MiniLM-L6-v2`
   - Dimensions: 384 (auto-adjusted to match your index)
   - Requires: `HUGGINGFACE_API_KEY`

3. **Enhanced Fallback** (Always Available)
   - Custom algorithm with character, word, and n-gram features
   - Configurable dimensions (matches your index)
   - No API key required

## 🚨 Troubleshooting

### Common Issues

1. **Upload Failures**
   - Check file format (must be .txt, .md, or .json)
   - Ensure files are not empty
   - Verify Pinecone connection

2. **Empty Search Results**
   - Run the setup script to add sample data
   - Check if documents were uploaded successfully
   - Verify embedding generation

3. **Connection Errors**
   - Verify environment variables
   - Check Pinecone API key and host URL
   - Ensure index exists and is accessible

### Debug Mode

Enable detailed logging:

```bash
# In your .env file
DEBUG=rag:*
```

## 🔒 Security & Best Practices

1. **Environment Variables**: Never commit API keys to version control
2. **File Validation**: Only upload trusted documents
3. **Access Control**: Implement authentication for production use
4. **Data Privacy**: Be mindful of sensitive information in documents
5. **Rate Limiting**: Consider implementing rate limits for API endpoints

## 📈 Performance Optimization

1. **Batch Operations**: Upload multiple files together
2. **Chunk Size Tuning**: Adjust based on your content type
3. **Embedding Caching**: Cache embeddings for frequently accessed content
4. **Index Optimization**: Use appropriate Pinecone index settings

## 🎉 What's Next?

Your RAG system is now ready! You can:

1. **Upload Documents**: Start with the RAG dashboard
2. **Test Queries**: Use the built-in testing interface
3. **Chat with RAG**: Enable knowledge search in the main chat
4. **Customize**: Modify chunking, embeddings, or UI as needed

Visit `/rag-test` to get started with your custom RAG system!