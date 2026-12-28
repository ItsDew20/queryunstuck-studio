audio_name: QueryUnstuck – Debug the RAG bot

The bot said refunds take 30 days. The docs say 5. The model didn't invent it: search handed it the wrong piece.

A splitter cut the doc every 2 lines, so "processed within 30 days." got glued to "Card refunds:". Split on headings and the card rule stays whole. (Sample data; scores from one embedding model, not a rule.)

Save this for your next interview.

#dataengineering #llm #rag #generativeai #queryunstuck
