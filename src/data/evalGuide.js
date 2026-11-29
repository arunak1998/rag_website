// Text for the Evaluation page. Results come from eval.json (written by evaluate.py);
// FIXES quote specific results, so review them if you re-run the evaluation.

export const STEPS = [
  {
    id: "extraction",
    chip: "EXTRACT",
    name: "Extraction",
    flow: "PDF → text",
    question: "Did clean text come out of the documents?",
    what: "Everything downstream works on the extracted text. If tables are scrambled or junk gets in here, no later step can recover it.",
    checks: [
      "Read 20 random chunks side by side with the source PDF.",
      "Tables keep their rows and columns; headings stay separate from body text.",
      "No merged or broken sentences, no OCR junk.",
      "Page headers, footers and web-page buttons are removed.",
    ],
    interview: "I first read a sample of extracted chunks against the source, because bad extraction silently poisons every later step.",
    tools: "PyMuPDF, pdfplumber, Unstructured, Docling, LlamaParse",
  },
  {
    id: "chunking",
    chip: "CHUNK",
    name: "Chunking",
    flow: "text → chunks → vectors",
    question: "Is each fact kept whole inside one chunk, at a size the embedding model can read?",
    what: "Each chunk becomes one vector. A fact split across two chunks is hard to find, a chunk over the model's input limit is silently cut off, and a chunk mixing many topics matches none of them well.",
    checks: [
      "Every golden-set fact sits whole inside a single chunk.",
      "No chunk exceeds the embedding model's input limit (count tokens with its tokenizer).",
      "No tiny junk chunks; chunk size and overlap suit the documents.",
      "Chunks don't mix unrelated topics.",
    ],
    interview: "For chunking I check that every fact in my golden set lands whole inside one chunk and that no chunk exceeds the embedding model's token limit.",
    tools: "The embedding model's tokenizer, LangChain text splitters",
  },
  {
    id: "retrieval",
    chip: "RETRIEVE",
    name: "Retrieval",
    flow: "question → top-K chunks",
    question: "Did we fetch the correct chunk?",
    what: "For each golden question we search the vector DB and look for the correct chunk in the results. Only the top K reach the LLM, so a chunk ranked lower might as well not exist. No LLM is involved, so this isolates search quality.",
    checks: [
      "Recall@K: is the correct chunk in the top K at all?",
      "MRR: how high is it ranked? (average of 1 ÷ rank)",
      "Context precision: how much of the top K is actually relevant?",
    ],
    interview: "I measure retrieval on its own with Recall@K and MRR: if the correct chunk isn't in the top K, no prompt can fix the answer.",
    tools: "RAGAS, DeepEval, or a short Recall@K script like ours",
  },
  {
    id: "generation",
    chip: "GENERATE",
    name: "Generation",
    flow: "chunks + question → answer",
    question: "Is the answer faithful, relevant and correct?",
    what: "Now we run the full app and grade every answer with an LLM-as-judge: a second model call that sees the question, the context, the answer and the reference answer.",
    checks: [
      "Faithfulness: is every claim supported by the context? Low means hallucination.",
      "Answer relevancy: does it actually answer the question?",
      "Correctness: does it match the reference answer?",
    ],
    interview: "For generation I use an LLM judge for faithfulness, relevancy and correctness. Faithful-but-wrong usually means retrieval failed, not the LLM.",
    tools: "RAGAS, DeepEval, TruLens, LangSmith, Arize Phoenix",
  },
];

// What our own results say we should fix, per step.
export const FIXES = {
  extraction: "Strip the print header/footer lines and re-extract with a layout-aware parser (e.g. PyMuPDF or Docling) before chunking.",
  chunking: "q10's answer sits in a chunk that mixes 4 topics (intellectual property, reverse engineering, usernames, licences). Smaller chunks split on section headings would give that fact its own vector.",
  retrieval: "q03 and q04 were ranked #7 and #5, just outside the top 4: fetch the top 10–20 and add a reranker (cross-encoder). For q10, add hybrid search so exact words like \"URL\" and \"username\" match.",
  generation: "q06 was right but left out the licence Instagram gets to your content. Ask for complete answers in the prompt: \"include conditions and exceptions\".",
};

export const INTERVIEW_QA = [
  {
    q: "How do you evaluate a RAG system?",
    a: "Layer by layer against a golden test set: extraction, chunking, retrieval, then generation. If the correct chunk isn't retrieved, it's a retrieval-side problem (Recall@K, MRR). If it's retrieved but the answer is wrong, it's the LLM (faithfulness, correctness).",
  },
  {
    q: "What is a golden test set?",
    a: "50–200 real questions, each with the correct chunk (or the evidence sentence that identifies it) and a reference answer. Include questions the documents can't answer, to test that the model says \"I don't know\".",
  },
  {
    q: "What's the difference between Recall@K and MRR?",
    a: "Recall@K asks whether the correct chunk is in the top K at all. MRR asks how high it's ranked: the average of 1 ÷ rank, so rank 1 scores 1.0 and rank 4 scores 0.25.",
  },
  {
    q: "Faithfulness vs correctness?",
    a: "Faithfulness means every claim is backed by the retrieved context (no hallucination). Correctness means it matches the truth. An answer can be faithful but wrong: our model honestly said \"I don't know\" when retrieval missed the chunk.",
  },
  {
    q: "What is the oracle test?",
    a: "Give the LLM only the correct chunk. If it now answers correctly, the LLM is fine and the problem is upstream in extraction, chunking or retrieval.",
  },
  {
    q: "How do you evaluate chunking?",
    a: "Check that every golden-set fact lands whole inside one chunk, that no chunk exceeds the embedding model's token limit, and that there are no junk or mixed-topic chunks. Then compare Recall@K across chunk sizes.",
  },
  {
    q: "Why not detect \"no answer\" with a similarity-score threshold?",
    a: "Scores don't separate cleanly. In our test, an unanswerable question scored 0.67, higher than an answerable one at 0.65. Use a clear prompt rule plus unanswerable questions in the golden set instead.",
  },
];

export const INTERVIEW_ANSWER =
  "I evaluate RAG layer by layer: extraction, chunking, retrieval, generation. I keep a golden set of questions with their correct chunks. If the correct chunk isn't retrieved, it's a retrieval-side problem, which I measure with Recall@K and MRR. If it's retrieved but the answer is still wrong, it's the LLM, which I measure with faithfulness and answer relevancy. An oracle test, giving the LLM the correct chunk directly, confirms which side is at fault.";

// The checklist as plain-text Markdown for the "Copy checklist" button.
export function checklistMarkdown(pageUrl) {
  const lines = [
    "# RAG Evaluation: step-by-step checklist",
    "",
    "Don't blame the LLM first. Investigate the pipeline in order: extraction → chunking → retrieval → generation.",
    "",
    "## Step 0: Golden test set",
    "- [ ] 50–200 questions, each with the correct chunk (evidence) and a reference answer.",
    "- [ ] Include questions the documents can't answer.",
    "",
  ];
  STEPS.forEach((s, i) => {
    lines.push(`## Step ${i + 1}: ${s.name} (${s.flow})`, ...s.checks.map((c) => `- [ ] ${c}`), `Tools: ${s.tools}`, "");
  });
  lines.push(
    "## Find the culprit",
    "- [ ] Correct chunk not in the top K → retrieval side (check extraction, chunking, retrieval).",
    "- [ ] Correct chunk in the top K but answer wrong → the LLM.",
    "- [ ] Oracle test: give the LLM only the correct chunk. Right answer → the problem is upstream.",
    "- [ ] Re-run the golden set after every change, like regression tests.",
    "",
    "## Interview answer",
    `> ${INTERVIEW_ANSWER}`,
    "",
    `Made by Arunkumar Ravichandran · https://instagram.com/arunkumarravichandran_ak${pageUrl ? ` · ${pageUrl}` : ""}`
  );
  return lines.join("\n");
}
