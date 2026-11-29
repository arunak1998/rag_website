// All text for the /eval page. Checklist ticks are saved by id: "<sectionId>-<index>".

export const PAGE_TITLE = "RAG Evaluation — The 4-Suspect Investigation Checklist";

export const HERO = {
  title: "RAG gave a wrong answer. Who's the culprit?",
  intro: "Don't blame the LLM first. The LLM is the last suspect. Investigate the pipeline in order.",
};

export const SUSPECTS = [
  {
    id: "extract",
    chip: "EXTRACT",
    number: 1,
    name: "Extraction",
    flow: "document → text",
    what: "Text is pulled out of PDFs and docs, including tables, headings and paragraphs.",
    checksTitle: "Checks",
    checks: [
      "Read 20 random extracted chunks side by side with the source.",
      "Tables keep their rows and columns.",
      "Headings stay separate from the body text.",
      "No merged or broken sentences.",
      "No OCR junk (stray symbols, misread characters).",
      "Page headers and footers are removed.",
    ],
    symptom: "Wrong or jumbled info from the very start, so every later step is working with bad text.",
    tools: ["PyMuPDF", "pdfplumber", "Unstructured", "Docling", "LlamaParse"],
  },
  {
    id: "embed",
    chip: "EMBED",
    number: 2,
    name: "Embedding",
    flow: "chunks → vectors",
    what: "Text is split into chunks, and each chunk's meaning is stored as numbers (vectors).",
    checksTitle: "Checks",
    checks: [
      "Count tokens for every chunk with the embedding model's own tokenizer.",
      "No chunk goes over the model's max input. A longer chunk gets silently truncated.",
      "Chunk size and overlap make sense for your documents.",
      "Domain terms, codes and IDs can actually be found. If not, add keyword (BM25) search.",
    ],
    symptom: "Info that exists in the document never shows up in search.",
    tools: ["The model's own tokenizer", "sentence-transformers", "MTEB leaderboard (to choose a model)"],
  },
  {
    id: "retrieve",
    chip: "RETRIEVE",
    number: 3,
    name: "Retrieval",
    flow: "question → top-K chunks",
    what: "For each question, the top-K most similar chunks are fetched. The correct chunk is the key witness.",
    checksTitle: "Metrics",
    checks: [
      { term: "Recall@K / Hit rate@K", text: "is the correct chunk in the top-K at all?" },
      { term: "MRR and nDCG", text: "how high is the correct chunk ranked?" },
      { term: "Context precision", text: "how much of what was retrieved is relevant?" },
    ],
    symptom: "The correct chunk is missing from the top-K, so the LLM never gets the right info.",
    fixes: [
      "Hybrid search (dense + BM25)",
      "A reranker (cross-encoder)",
      "Tune K",
      "Query rewriting",
      "Better chunking",
    ],
    tools: ["RAGAS", "DeepEval", "Your own Recall@K script"],
  },
  {
    id: "llm",
    chip: "LLM",
    number: 4,
    name: "Generation",
    flow: "chunks + question → answer",
    what: "The retrieved chunks and the question go to the LLM.",
    checksTitle: "Metrics",
    checks: [
      { term: "Faithfulness / groundedness", text: "is every claim supported by the context?" },
      { term: "Answer relevancy", text: "does it actually answer the question?" },
      { term: "Correctness", text: "does it match the reference answer?" },
    ],
    symptom: "The LLM says things that are not in the context. That's hallucination.",
    fixes: [
      "A stricter prompt: \"Answer only from the context, otherwise say you don't know.\"",
      "Ask for citations",
      "A lower temperature",
      "A stronger model",
    ],
    tools: ["RAGAS", "DeepEval", "TruLens", "LangSmith", "Arize Phoenix"],
    toolsNote: "LLM-as-judge",
  },
];

export const GOLDEN = {
  id: "evidence",
  title: "Final evidence: the golden test set",
  subtitle: "How production teams evaluate",
  sampleRow: {
    question: "What is the minimum age to use Instagram?",
    chunkId: "instagram-terms_p3_c2",
    answer: "At least 13, or the minimum legal age in your country.",
  },
  steps: [
    { text: "Build 50–200 rows of: question, ID of the correct chunk, reference answer." },
    {
      text: "Run retrieval. The correct chunk doesn't come back?",
      verdict: { tone: "red", label: "Retrieval-side culprit: check extraction, embedding, retrieval" },
    },
    {
      text: "The correct chunk comes back, but the answer is still wrong?",
      verdict: { tone: "red", label: "The LLM is the culprit" },
    },
    {
      text: "Oracle test: pass the correct chunk straight to the LLM. Is the answer right?",
      verdict: { tone: "green", label: "The LLM is fine, the problem is upstream" },
    },
    { text: "Re-run this test set after every change (new chunking, new model, new prompt), like regression tests." },
  ],
};

export const INTERVIEW_ANSWER =
  "I evaluate RAG layer by layer: extraction, embedding, retrieval, generation. I keep a golden set of questions with their correct chunks. If the correct chunk isn't retrieved, it's a retrieval-side problem, which I measure with Recall@K and MRR. If it's retrieved but the answer is still wrong, it's the LLM, which I measure with faithfulness and answer relevancy.";

export const AUTHOR = "Arunkumar Ravichandran";
export const INSTAGRAM_URL = "https://instagram.com/arunkumarravichandran_ak";

// ---------- Helpers ----------

export const checkId = (sectionId, index) => `${sectionId}-${index}`;

// Checklist items are plain strings or { term, text, verdict } objects.
export const toItem = (item) => (typeof item === "string" ? { text: item } : item);

export const ALL_CHECK_IDS = [
  ...SUSPECTS.flatMap((s) => s.checks.map((_, i) => checkId(s.id, i))),
  ...GOLDEN.steps.map((_, i) => checkId(GOLDEN.id, i)),
];
