# qu-004 research: 15 Must-Know AI/LLM Concepts for Data Engineers

## Core idea
Data engineers build the pipelines that feed LLM apps: ingest, clean, chunk, embed, index, serve, evaluate. The 15 terms follow that path. All definitions are vendor-neutral.

## The 15
1. Token: text unit a model reads and bills by.
2. Context window: max tokens model sees per request, output included.
3. Prompt: input instructions and data sent to model.
4. Temperature: sampling setting controlling output randomness.
5. Embedding: vector of numbers capturing meaning.
6. Cosine similarity: angle-based closeness of two vectors.
7. Chunking: splitting documents into retrievable pieces.
8. Vector index: structure for fast similarity search (e.g. pgvector HNSW).
9. ANN search: near neighbours, trading some recall for speed.
10. RAG: retrieve relevant data, then generate with it.
11. Fine-tuning: further training a model on your data.
12. Hallucination: fluent output that is false or unsupported.
13. Evals: repeatable tests measuring LLM output quality.
14. Guardrails: checks on inputs and outputs for safety.
15. Tool calling: model returns a structured call; app or API runs it.

Dropped: inference (generic), reranking and vector database (no primary source opened; covered by 8-10), agents (broad).

## How the RAG pipeline works (animation order)
1. Documents split into chunks.
2. Each chunk becomes an embedding (vector).
3. Vectors stored in a vector index (exact scan or approximate with HNSW/IVFFlat).
4. User query embedded with the same model; nearest chunks found by cosine distance. Say "same model", not "identical processing" — Voyage uses a separate `input_type` for queries vs documents.
5. Nearest chunks placed in the prompt, inside the context window.
6. Model generates the answer; evals and guardrails check it.

## Angle A: winning angle for the reel (reel-animated, debug story)
Sample doc split every 2 lines gives 3 pieces:
- P1: "Refund policy / Bank transfer refunds:"
- P2: "processed within 30 days. / Card refunds:"
- P3: "processed within 5 business days."

Question: "How long do card refunds take?" With this split, P2 ranks first (bge-small-en-v1.5 cosine sim 0.917; all-MiniLM-L6-v2: 0.817). One model's scores, not a rule — must be labelled on screen.
Every-2-lines split, other pieces: "Refund policy / Bank transfer refunds:" 0.717, "processed within 5 business days." 0.672 (bge). Heading split, other pieces: 0.829, 0.779.
Heading split keeps "Card refunds:" with "processed within 5 business days." so P3 ranks first (bge 0.886; MiniLM 0.921).

Cause: fixed-size cutting put a heading and unrelated content in the same chunk. Fix: split at structural boundaries (headings). LangChain `MarkdownHeaderTextSplitter` documents this practice: "structural boundaries keep related content together" (secondary). Anthropic contextual retrieval confirms "the choice of chunk boundary can affect retrieval performance" (primary, already in sources).

Script note: say "it didn't invent the 30" — not "this is not a hallucination". The wrong text was retrieved, not fabricated by the model.

## Misconceptions
- Context window is not training data; it is per-request working memory.
- Temperature 0 is not fully deterministic (Anthropic glossary says so).
- RAG reduces, not eliminates, hallucination; quality depends on what is retrieved.
- Approximate indexes can return different results than exact search; measure recall.
- Cosine distance (`<=>`) is 1 minus cosine similarity; do not mix up direction.
- Token != word.

## What NOT to claim
- No context sizes, prices, token-per-word ratios (vary by model; Anthropic notes tokenizers differ by model).
- No claim that RAG beats fine-tuning; they are complementary.
- No "best" chunk size or embedding dimension.
- HNSW "logarithmic time" is a paper claim, not a guarantee.
- Embedding test scores are from BAAI/bge-small-en-v1.5 and sentence-transformers/all-MiniLM-L6-v2 via fastembed; label on screen as "one embedding model, not a rule"; do not generalise beyond this sample.
- UNVERIFIED: dedicated primary definitions for "prompt", "vector database" and "reranking"; "prompt" definition is generic. Not used as claims.
