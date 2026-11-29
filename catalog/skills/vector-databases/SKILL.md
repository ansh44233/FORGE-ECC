---
description: Store and query embeddings with pgvector, Pinecone, Qdrant, Weaviate or Chroma: chunking, indexes, filters and re-embedding
profile: full
tags: ai, embeddings, vector-database, rag
---

# Vector databases

Retrieval quality is decided by chunking, metadata and evaluation more than by the database.

## Data
- Store the source id, chunk text, embedding model name and version with every vector.
- Chunk by structure (headings, paragraphs) with overlap; keep chunks within the model's sweet spot.

## Querying
- Apply tenant and permission filters inside the vector query.
- Use an ANN index (HNSW/IVF) with parameters tuned on your data; consider hybrid search (BM25 + vectors) and reranking.

## Lifecycle
- Re-embed everything when the embedding model changes; never mix models in one index.
- Delete vectors when the source is deleted.

## Verify
Run a small labeled retrieval eval (queries → expected documents) and report recall@k before and after the change.
