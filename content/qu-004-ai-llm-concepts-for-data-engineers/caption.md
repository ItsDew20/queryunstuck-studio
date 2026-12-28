audio_name: QueryUnstuck – Debug the RAG bot

The bot said refunds take 30 days. The docs say 5. The model didn't invent it: search handed it the wrong piece.

A splitter cut the doc every 2 lines, so "processed within 30 days." got glued to "Card refunds:". Split on headings and the card rule stays whole. (Sample data; scores from one embedding model, not a rule.)

Save this for your next interview.

#dataengineering #llm #rag #generativeai #queryunstuck

## Carousel caption

Debugging a wrong RAG answer, then 15 AI terms for data engineers.

Before anyone asks
1. Chunking: split docs into retrievable pieces
2. Embedding: a vector of numbers for meaning
3. Vector index: structure for fast similarity search

Retrieve and build the prompt
4. ANN search: approximate; trades recall for speed
5. Cosine similarity: how closely two vectors align
6. Prompt: the instructions and data you send
7. Token: a chunk of text the model reads
8. Context window: max tokens per request, output included

Generate and check
9. Temperature: controls randomness; 0 can still vary
10. Hallucination: output that is false or unsupported
11. Guardrails: checks on inputs and outputs
12. Evals: repeatable tests of output quality

The pattern + off this path
13. RAG: retrieve relevant data, then generate
14. Tool calling: model emits a call; app or API runs it
15. Fine-tuning: further train a model on your own data

Swipe, then save for your next interview.

#dataengineering #llm #rag #generativeai #queryunstuck
