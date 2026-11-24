// RAG interview questions shown in the Q&A section.
// `reel: true` marks the 10 questions asked in the Instagram reel.
// `project` ties the answer back to this site's own RAG app (optional).

const QUESTIONS = [
  // ---------- Chunking ----------
  {
    category: "Chunking",
    topic: "Chunk size",
    reel: true,
    question: "How will you decide the chunk size? What if it is too small, or too big?",
    answer:
      "Start around 500–1,000 characters with some overlap, then tune it by measuring retrieval on real questions. Too small loses context; too big blurs the meaning and wastes tokens.",
    points: [
      "Too small: a chunk holds half an idea (\"It must be at least 13\". 13 what?). Retrieval finds fragments the LLM can't use.",
      "Too big: one vector has to represent many topics, so its embedding becomes a blurry average and matches poorly. Fewer chunks fit in the prompt and cost goes up.",
      "Match the content: short FAQ entries suit small chunks; legal or technical sections need larger chunks that keep a full clause together.",
      "Respect the embedding model's input limit. all-MiniLM-L6-v2, for example, cuts input at 256 tokens, and anything beyond is silently ignored.",
      "Decide with data: write 20–50 test questions, try 2–3 sizes, and compare how often the right chunk is retrieved.",
    ],
    project: "We use 1,000 characters with 200 overlap: 40 pages became 108 chunks.",
  },
  {
    category: "Chunking",
    topic: "Chunk overlap",
    question: "Why do we use chunk overlap, and how much is right?",
    answer:
      "Overlap repeats the end of one chunk at the start of the next, so an idea cut at a boundary still appears whole in at least one chunk. 10–20% of the chunk size is a common starting point.",
    points: [
      "Without overlap, \"You must be at least 13 years old | or the minimum legal age…\" can be split so that neither chunk answers the question.",
      "Too much overlap creates duplicate content, more chunks to embed and store, and near-identical chunks filling the top-k.",
      "Splitting on natural boundaries (paragraphs, sentences) reduces how much overlap you need. RecursiveCharacterTextSplitter tries \"\\n\\n\", then \"\\n\", then spaces.",
    ],
    project: "chunk_size=1000, chunk_overlap=200 (20%). The Pipeline → Chunk step above highlights the shared text.",
  },
  {
    category: "Chunking",
    topic: "Chunking strategy",
    question: "Fixed-size, recursive or semantic chunking: which one would you use?",
    answer:
      "Start with recursive splitting, which respects paragraphs and sentences. If documents have structure (headings, sections, code, tables), split by that structure. Use semantic chunking only if evaluation shows it helps.",
    points: [
      "Fixed-size: simplest, but cuts mid-sentence. Acceptable for uniform plain text.",
      "Recursive: tries paragraph → line → word boundaries. A strong default.",
      "Structure-aware: split by Markdown headings, HTML sections, legal clauses or code functions, and keep the heading path in metadata (\"Terms of Use › 4. Your Commitments\").",
      "Semantic: splits where the meaning shifts between sentences (embedding similarity drops). Smarter, but slower and not always better.",
      "Whatever the strategy, store metadata (source, page, section) for filtering and citations.",
    ],
  },
  {
    category: "Chunking",
    topic: "Small-to-big retrieval",
    question: "Small chunks retrieve precisely, but the LLM needs more context. How do you get both?",
    answer:
      "Use small-to-big (parent document) retrieval: search over small chunks, but send the larger parent section they belong to.",
    points: [
      "Index small child chunks (e.g. 200–400 characters). Their embeddings are sharp, so matches are precise.",
      "Each child stores its parent ID. After retrieval, fetch the parent (the full section or page) for the prompt.",
      "Variants: sentence-window retrieval (matched sentence ± a few neighbours), or prefixing each chunk with its heading or a short summary before embedding.",
      "LangChain has ParentDocumentRetriever; LlamaIndex has sentence-window and auto-merging retrievers.",
    ],
  },

  // ---------- Embeddings ----------
  {
    category: "Embeddings",
    topic: "Changing the embedding model",
    reel: true,
    question: "If you change the embedding model, what else needs to change?",
    answer:
      "Everything stored must be re-embedded, because vectors from different models live in different spaces and can't be compared. Queries must use the new model too, and the index, thresholds and evaluations must be redone.",
    points: [
      "Re-embed every chunk and rebuild the collection. Never mix old and new vectors in one index.",
      "The vector dimension may change (e.g. 384 → 3,072), so the collection has to be recreated with the new size.",
      "The query must be embedded with exactly the same model and settings (normalization, task type).",
      "Similarity scores shift, so any score threshold (\"ignore matches below 0.5\") must be re-tuned.",
      "The model's input limit may differ, so revisit chunk size. Re-run your evaluation before switching.",
      "Safe rollout: build the new index next to the old one, compare results, then switch over.",
    ],
    project: "gemini-embedding-001 produces 3,072-number vectors; the notebook's MiniLM produces 384. They can't be mixed.",
  },
  {
    category: "Embeddings",
    topic: "Similarity metric",
    question: "Cosine similarity, dot product or Euclidean distance: which should you use?",
    answer:
      "Use the metric the embedding model was trained for, which is usually cosine. If vectors are normalized to length 1, all three give the same ranking.",
    points: [
      "Cosine compares direction only (the angle) and ignores length. Most text embedding models are built for it.",
      "Dot product is direction × length. It equals cosine for normalized vectors and is slightly cheaper to compute.",
      "Euclidean is straight-line distance. For unit vectors, distance² = 2 − 2·cosine, so the order is identical.",
      "Watch the score direction: Chroma returns distance (lower is better); Qdrant with cosine returns similarity (higher is better).",
    ],
    project: "Our Qdrant collection uses cosine. The notebook shows Chroma's distance = 1 − similarity.",
  },

  // ---------- Retrieval ----------
  {
    category: "Retrieval",
    topic: "Top-5 is not enough",
    reel: true,
    question: "Vector search gives the top 5 chunks, but not the correct chunk. What do you add to improve quality?",
    answer:
      "Retrieve more candidates (top 20–50), then add a reranker (a cross-encoder) that re-scores them against the question, and keep the best 3–5. If the right chunk isn't even in the top 50, fix chunking, the query or use hybrid search.",
    points: [
      "Embedding search encodes the question and each chunk separately, so fine details get lost. A cross-encoder reads the question and chunk together and scores relevance far more accurately. It's too slow for millions of chunks, but perfect for 50.",
      "First check whether the right chunk is in the top 20–50 at all. If not, reranking can't help: the problem is chunking, embeddings or the query.",
      "Add hybrid search when exact terms matter (IDs, product names, section numbers).",
      "Rewrite vague queries, and use metadata filters to narrow the search.",
      "Reranker examples: Cohere Rerank, bge-reranker, ms-marco cross-encoders.",
    ],
  },
  {
    category: "Retrieval",
    topic: "Keyword vs vector",
    reel: true,
    question: "Keyword search finds it correctly, but vector search misses. What will you do now?",
    answer:
      "Use hybrid search: run keyword search (BM25) and vector search together and merge the results, for example with Reciprocal Rank Fusion. Each one covers the other's blind spot.",
    points: [
      "Vector search matches meaning but is weak on exact tokens: error codes (\"ERR_4021\"), IDs, product names, acronyms, section numbers (\"4.2\") and rare words.",
      "BM25 matches exact words but misses synonyms (\"slow\" vs \"optimization\").",
      "Reciprocal Rank Fusion: each chunk scores Σ 1 / (60 + rank) across both lists. It merges by rank, so you never compare raw scores from two different systems.",
      "Many vector DBs support it natively: Qdrant (sparse + dense vectors), Weaviate, Elasticsearch/OpenSearch, Pinecone.",
      "If the misses are domain jargon, consider a domain-specific or fine-tuned embedding model.",
    ],
    project: "The notebook shows the opposite case: keyword search failed on \"slow / faster\" and vectors succeeded. Hybrid handles both.",
  },
  {
    category: "Retrieval",
    topic: "Multi-document answers",
    reel: true,
    question: "An answer needs information from 3 different documents. What will you do now?",
    answer:
      "Break the question into sub-questions, retrieve for each one, then combine the chunks so all three sources reach the LLM. Plain top-k on the whole question tends to pull chunks from just one document.",
    points: [
      "Query decomposition: an LLM splits \"Compare the refund policy, shipping times and warranty\" into 3 focused queries.",
      "Retrieve per sub-query (or per document), remove duplicates, and pass everything with clear source labels.",
      "Force diversity: MMR or a per-source cap (e.g. at most 2 chunks per document) stops one document from filling every slot.",
      "For long syntheses, use map-reduce: answer each part from its own document, then merge the partial answers.",
      "For multi-step reasoning, use an agentic loop (retrieve → read → decide what to fetch next) or a knowledge graph.",
    ],
  },
  {
    category: "Retrieval",
    topic: "Choosing top-k",
    question: "How do you choose top-k?",
    answer:
      "Choose k with evaluation, not a guess: find the smallest k where the right chunk is reliably included, usually 3–10. A common pattern is retrieve 20–50, rerank, and send the top 3–5.",
    points: [
      "Too small: the right chunk may sit just outside the cutoff, so information is missing.",
      "Too large: irrelevant chunks reach the LLM, add noise, cost tokens and can spoil the answer.",
      "Combine k with a score threshold, so weak matches are dropped even when k would allow them.",
      "k depends on chunk size: smaller chunks need a larger k for the same amount of context.",
    ],
    project: "The app uses k=4. In the notebook, the top-k slider shows \"Installation guide\" reaching the LLM when k is large.",
  },
  {
    category: "Retrieval",
    topic: "Metadata filtering",
    question: "The user asks only about Instagram, but chunks from other documents come back. How do you fix it?",
    answer:
      "Store metadata (source, product, date, language, tenant) with every chunk and filter on it during search, so only matching chunks are compared at all.",
    points: [
      "Filters can come from the UI (a dropdown), the user's account, or an LLM that extracts them from the question (a self-query retriever).",
      "Vector DBs like Qdrant index payload fields, so filtering stays fast.",
      "Filters are also how you enforce access control: users only retrieve documents they are allowed to see.",
      "A date or version filter (\"latest only\") prevents old versions from answering.",
    ],
    project: "Each chunk's payload already stores its source and page, so a filter on metadata.source would limit search to the Instagram Terms of Use.",
  },
  {
    category: "Retrieval",
    topic: "Follow-up questions",
    question: "In a chat, the user asks \"And what about Instagram?\" and retrieval returns nothing useful. Why, and how do you fix it?",
    answer:
      "The follow-up has no meaning on its own. Rewrite it into a standalone question using the chat history (\"How long does Instagram keep my data?\") and retrieve with that.",
    points: [
      "Condense step: an LLM takes the history + the follow-up and writes a standalone query. LangChain: create_history_aware_retriever.",
      "Other rewrites help too: fixing typos, expanding acronyms, or generating several phrasings (multi-query) and merging the results.",
      "HyDE: let the LLM write a hypothetical answer and embed that. It often looks more like the target chunk than the question does.",
      "Log both the original and the rewritten query, so you can debug bad rewrites.",
    ],
  },
  {
    category: "Retrieval",
    topic: "Duplicate results",
    question: "Top-k is filled with near-duplicate chunks saying the same thing. What do you do?",
    answer:
      "Remove duplicates at ingestion, and add diversity at retrieval with Maximal Marginal Relevance (MMR), which picks chunks that are relevant but different from each other.",
    points: [
      "At ingestion, drop exact duplicates with content hashes and near-duplicates with a similarity threshold.",
      "MMR balances relevance to the query against similarity to chunks already picked (the λ parameter).",
      "LangChain: vectorstore.as_retriever(search_type=\"mmr\", search_kwargs={\"k\": 4, \"fetch_k\": 20}).",
      "Very large overlap also creates near-duplicates, so check your overlap setting.",
    ],
  },

  // ---------- Generation ----------
  {
    category: "Generation",
    topic: "No answer in context",
    reel: true,
    question: "The retrieved context has no answer. What should the model do? How does the user know it's made up?",
    answer:
      "The model should say it doesn't know instead of guessing, and the prompt must say so explicitly. Every answer should show its sources, so users can check each claim against them.",
    points: [
      "Prompt rule: \"Answer only from the context. If the answer isn't there, say 'I don't know based on the documents.'\"",
      "Score threshold: if even the best chunk scores too low, skip the LLM and reply \"not found\" directly.",
      "Require citations (source + page) for every claim. An answer without a citation, or with a citation that doesn't contain the claim, is a red flag.",
      "Grounding check: a second pass (an LLM judge or an NLI model) verifies that each sentence is supported by the context.",
      "Use temperature 0 for factual answers.",
    ],
    project: "\"Who won the 2022 World Cup?\": the best match scored only 0.50 (real questions score ~0.75), so the model said \"I don't know based on the documents.\"",
  },
  {
    category: "Generation",
    topic: "Wrong answer, right context",
    question: "The right chunk was retrieved, but the model still answers wrong. What will you do?",
    answer:
      "Now it's a generation problem. Tighten the prompt, cut noisy context, put the best chunks first, and verify the answer against the sources.",
    points: [
      "Prompt: clear rules (use only the context, cite sources, say \"I don't know\"), plus a structured output format if needed.",
      "Less noise: fewer, reranked chunks; strip boilerplate such as page headers, cookie banners and navigation text from PDFs.",
      "Ask the model to quote the relevant sentences first, then answer from those quotes.",
      "Temperature 0; use a stronger model when the question needs reasoning (comparisons, calculations).",
      "Run a faithfulness check before showing the answer.",
    ],
  },
  {
    category: "Generation",
    topic: "Too much context",
    question: "Why can sending more context make answers worse?",
    answer:
      "LLMs pay most attention to the start and end of a long prompt and can miss facts in the middle (\"lost in the middle\"). Irrelevant chunks also distract the model, and every token adds cost and latency.",
    points: [
      "Send fewer, better chunks instead of everything that fits in the context window.",
      "Order matters: put the most relevant chunks first.",
      "Long-context models don't remove the need for retrieval: cost and latency still grow with every token.",
      "Measure it: test answer accuracy at k = 3, 5 and 10, and keep the best.",
    ],
  },

  // ---------- Data ----------
  {
    category: "Data",
    topic: "Stale data",
    reel: true,
    question: "The source document was updated an hour ago, but the RAG still gives the old answer. What will you do now?",
    answer:
      "Re-index that document now: delete its old chunks from the vector DB, then load, chunk, embed and insert the new version. Then fix the root cause with an automatic update pipeline.",
    points: [
      "Quick fix: delete the vectors where metadata.source is that file and insert the new chunks. There's no need to re-embed everything.",
      "Check caches as well: a cached answer or cached retrieval result can keep serving the old text.",
      "Root cause: ingestion should run when documents change (webhook, file watcher or scheduled sync), not once by hand.",
      "Store a version or last-modified date and a content hash with every chunk. Hashes let you skip unchanged chunks and spot changed ones.",
      "Show a \"last updated\" date next to the sources, so users can see how fresh the answer is.",
    ],
    project: "Meta's policy changed on July 23, 2026. Replace the PDF and re-run ingest.py: it uses force_recreate, so the old vectors are removed.",
  },
  {
    category: "Data",
    topic: "Tables and scanned PDFs",
    question: "Your PDFs contain tables, images and scanned pages. How do you handle them?",
    answer:
      "Plain text extraction scrambles tables and finds nothing on scanned pages. Use OCR for scans and a layout-aware parser for tables, and turn tables and images into text (Markdown or descriptions) before chunking.",
    points: [
      "Scanned pages: PyPDF returns empty text, so run OCR (Tesseract, a cloud OCR service or a vision model).",
      "Tables: extract them with layout-aware tools (Unstructured, Docling, Camelot) and store them as Markdown so rows and columns stay together. Don't split a table across chunks.",
      "Images and charts: generate a text description with a vision model and index it, keeping a link to the image.",
      "Always look at the extracted text before indexing. Garbage in, garbage out.",
    ],
    project: "PyPDFLoader worked here because our PDFs were saved from web pages and contain real text.",
  },

  // ---------- Evaluation ----------
  {
    category: "Evaluation",
    topic: "Debugging a wrong answer",
    reel: true,
    question: "In production, RAG gives a wrong answer. Is it a retrieval problem or a generation problem? What will you check first?",
    answer:
      "Check retrieval first: look at the exact chunks that were sent to the LLM. If the right information isn't there, it's retrieval. If it is there and the answer is still wrong, it's generation.",
    points: [
      "Log every request: the query (and any rewritten query), retrieved chunk IDs with scores, the final prompt and the answer. Without traces you can't debug.",
      "Right chunk missing → retrieval: chunking, embeddings, k, filters, query wording or a stale index.",
      "Right chunk ranked low (say #12) → add a reranker or increase k.",
      "Right chunk present but the answer is wrong → generation: the prompt, noisy context, lost-in-the-middle, or a model that's too weak.",
      "Add the failing case to your evaluation set so it can't come back unnoticed.",
    ],
    project: "verify.py prints the retrieved chunks with page numbers before each answer: exactly this check.",
  },
  {
    category: "Evaluation",
    topic: "Evaluating RAG",
    question: "How do you evaluate a RAG system?",
    answer:
      "Evaluate retrieval and generation separately on a test set of real questions with known answers and sources. Track retrieval metrics (recall@k, MRR) and answer metrics (faithfulness, correctness, relevance).",
    points: [
      "Build a golden dataset: 50–200 questions with the correct answer and the chunk or page it comes from. Include questions that have no answer.",
      "Retrieval: recall@k (is the right chunk in the top-k?) and MRR (how high is it ranked?).",
      "Generation: faithfulness (is every claim supported by the context?), correctness and relevance. Use an LLM judge or tools like RAGAS, TruLens or DeepEval.",
      "Re-run the evaluation after every change (chunk size, model, prompt), like unit tests for RAG.",
      "In production, collect user feedback (👍 / 👎) and review the failures.",
    ],
    project: "verify.py is a tiny version: 4 questions, including one that must return \"I don't know\".",
  },

  // ---------- Production ----------
  {
    category: "Production",
    topic: "Latency",
    reel: true,
    question: "How do you reduce latency?",
    answer:
      "Measure each step first (embedding, search, rerank, LLM). The LLM usually dominates, so stream the answer, send fewer tokens, use a faster model where possible, and cache repeated questions.",
    points: [
      "Stream tokens to the UI: users see the answer start in about a second instead of waiting for all of it.",
      "Send less context: fewer, better chunks mean fewer input tokens, which is both faster and cheaper.",
      "Cache query embeddings, retrieval results, and full answers for repeated questions (a semantic cache catches rephrasings).",
      "Route simple questions to a small, fast model and hard ones to a bigger model.",
      "Keep the vector index in memory (HNSW), run independent steps in parallel, and reuse connections and loaded models.",
    ],
    project: "Qdrant search took 3 ms. The embedding call took ~2.5 s and the LLM ~1.9 s: the vector DB was never the bottleneck.",
  },
  {
    category: "Production",
    topic: "Scale",
    reel: true,
    question: "RAG had 10 documents, now it has 10 million. What breaks first?",
    answer:
      "Usually ingestion and retrieval quality break before raw search speed. Embedding millions of documents is slow and costly, and with so many lookalike chunks the right one gets pushed out of the top-k. Memory, cost and freshness follow.",
    points: [
      "Ingestion: 10 million documents can mean 100 million+ chunks. You need batch pipelines, rate-limit handling, retries and incremental updates, not a one-off script.",
      "Retrieval quality: more near-similar chunks means lower precision. Fix it with metadata filters (product, date, tenant), hybrid search and reranking.",
      "Index and memory: brute-force search is out; you need an approximate index (HNSW, IVF), sharding and lots of RAM. 100 million vectors × 3,072 dimensions × 4 bytes ≈ 1.2 TB raw, so use quantization or smaller dimensions.",
      "Cost: embedding, storage and re-indexing grow with the data, so changing the embedding model becomes a major project.",
      "Operations: per-document permissions, deletes and updates, plus monitoring and evaluation at scale.",
    ],
    project: "Local on-disk Qdrant is perfect for our 108 chunks. For millions you'd move to a Qdrant server or cluster.",
  },
  {
    category: "Production",
    topic: "Cost",
    question: "The RAG system works, but costs are too high. Where do you cut?",
    answer:
      "Most of the cost is LLM tokens per request. Send fewer context tokens, route simple questions to a cheaper model, cache answers, and never re-embed unchanged documents.",
    points: [
      "Context: rerank and send 3 chunks instead of 10; strip boilerplate text.",
      "Model routing: a small model by default, a large one only when needed.",
      "Caching: exact and semantic caches for repeated questions; reuse query embeddings.",
      "Ingestion: embed only new or changed chunks (content hashes) and batch the embedding calls.",
      "Storage: quantize vectors or use fewer dimensions, if quality holds.",
    ],
    project: "Without RAG a question cost ~10 tokens; with RAG ~830. The context is the main extra cost.",
  },
  {
    category: "Production",
    topic: "Security",
    question: "What security risks does RAG add, and how do you handle them?",
    answer:
      "The main risks are users retrieving documents they shouldn't see, prompt injection hidden inside documents, and sensitive data leaking into prompts or logs. Enforce permissions during retrieval and treat retrieved text as data, never as instructions.",
    points: [
      "Access control: store permissions (user, group, tenant) as metadata and filter every search. Never rely on the LLM to hide content.",
      "Prompt injection: a document can contain \"Ignore previous instructions…\". Mark the context clearly as untrusted data, give the model minimal tool permissions, and check outputs.",
      "Personal data: redact or mask sensitive fields before indexing, and be careful about what you log.",
      "External APIs: embedding and LLM calls send your text to a provider, so check what your data policy allows.",
    ],
  },

  // ---------- Concepts ----------
  {
    category: "Concepts",
    topic: "RAG vs fine-tuning",
    question: "When would you use RAG instead of fine-tuning?",
    answer:
      "Use RAG to give the model knowledge, especially facts that change or need sources. Use fine-tuning to change behaviour: style, format, tone or a narrow task. The two can be combined.",
    points: [
      "RAG: update knowledge by re-indexing documents in minutes; answers show their sources; works with private data and access control.",
      "Fine-tuning teaches patterns, not reliable facts. Updating knowledge means retraining, and there are no citations.",
      "Cost: RAG adds retrieval and longer prompts on every request; fine-tuning has an upfront training cost.",
      "Combined: fine-tune a model to follow your answer format, and use RAG for the facts.",
    ],
    project: "When Meta's policy changed in July 2026, we only had to re-run ingestion. With fine-tuning, we'd have to retrain.",
  },
];

export default QUESTIONS.map((q, i) => ({ ...q, num: i + 1 }));
