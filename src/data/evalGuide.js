// Text for the Evaluation section: the 4-suspect checklist (the free "EVAL" resource),
// the fixes our own results point to, and the interview answer.
// FIXES refer to results in eval.json; review them if you re-run evaluate.py.

export const SUSPECTS = [
  {
    id: "extract",
    chip: "EXTRACT",
    name: "Extraction",
    flow: "document → text",
    checks: [
      "Read 20 random extracted chunks side by side with the source.",
      "Tables keep their rows and columns.",
      "Headings stay separate from the body text.",
      "No merged or broken sentences, no OCR junk.",
      "Page headers and footers are removed.",
    ],
    symptom: "Wrong or jumbled info from the very start.",
    tools: "PyMuPDF, pdfplumber, Unstructured, Docling, LlamaParse",
  },
  {
    id: "embed",
    chip: "EMBED",
    name: "Embedding",
    flow: "chunks → vectors",
    checks: [
      "Count tokens per chunk with the embedding model's own tokenizer.",
      "No chunk is over the model's max input (longer chunks get silently truncated).",
      "Chunk size and overlap make sense for your documents.",
      "Domain terms, codes and IDs can be found. If not, add keyword (BM25) search.",
    ],
    symptom: "Info that exists in the document never shows up in search.",
    tools: "The model's tokenizer, sentence-transformers, MTEB leaderboard",
  },
  {
    id: "retrieve",
    chip: "RETRIEVE",
    name: "Retrieval",
    flow: "question → top-K chunks",
    checks: [
      "Recall@K / Hit rate@K: is the correct chunk in the top-K at all?",
      "MRR and nDCG: how high is the correct chunk ranked?",
      "Context precision: how much of what was retrieved is relevant?",
    ],
    symptom: "The correct chunk is missing, so the LLM never gets the right info.",
    tools: "Fixes: hybrid search, reranker, tune K, query rewriting. Tools: RAGAS, DeepEval",
  },
  {
    id: "llm",
    chip: "LLM",
    name: "Generation",
    flow: "chunks + question → answer",
    checks: [
      "Faithfulness: is every claim supported by the context?",
      "Answer relevancy: does it actually answer the question?",
      "Correctness: does it match the reference answer?",
    ],
    symptom: "Says things that are not in the context (hallucination).",
    tools: "Fixes: stricter prompt, citations, lower temperature. Tools: RAGAS, DeepEval, TruLens, LangSmith, Arize Phoenix",
  },
];

// What our own results say we should fix, in pipeline order.
export const FIXES = [
  {
    suspect: "Extraction",
    finding: "Browser print headers, footers and web-page buttons leaked into the chunks, and hyperlinked words were pulled out of their sentences.",
    fix: "Strip the header/footer lines and re-extract with a layout-aware parser (e.g. PyMuPDF or Docling) before chunking.",
  },
  {
    suspect: "Retrieval",
    finding: "q03 and q04: the correct chunk was ranked #7 and #5, just outside the top 4.",
    fix: "Fetch the top 10 to 20, then add a reranker (cross-encoder) and keep the best 4.",
  },
  {
    suspect: "Retrieval",
    finding: "q10: the answer sits in a chunk that mixes 4 topics, so its vector matches none of them well. Not even in the top 10.",
    fix: "Smaller, cleaner chunks, plus hybrid search so exact words like \"URL\" and \"username\" match.",
  },
  {
    suspect: "LLM",
    finding: "q06: the answer was right but left out the licence Instagram gets to your content.",
    fix: "Ask for complete answers in the prompt: \"include conditions and exceptions\".",
  },
  {
    suspect: "Retrieval",
    finding: "A score threshold can't spot \"no answer\" here: an unanswerable question scored 0.67, higher than the answerable q10 (0.65).",
    fix: "Keep the \"say I don't know\" rule in the prompt and test it with unanswerable questions in the golden set.",
  },
];

export const INTERVIEW_ANSWER =
  "I evaluate RAG layer by layer: extraction, embedding, retrieval, generation. I keep a golden set of questions with their correct chunks. If the correct chunk isn't retrieved, it's a retrieval-side problem, which I measure with Recall@K and MRR. If it's retrieved but the answer is still wrong, it's the LLM, which I measure with faithfulness and answer relevancy.";

// The checklist as plain-text Markdown for the "Copy checklist" button.
export function checklistMarkdown(pageUrl) {
  const lines = [
    "# RAG Evaluation: the 4-suspect investigation checklist",
    "",
    "Don't blame the LLM first. The LLM is the last suspect. Investigate the pipeline in order.",
    "",
  ];
  SUSPECTS.forEach((s, i) => {
    lines.push(`## Suspect ${i + 1}: ${s.name} (${s.flow})`, ...s.checks.map((c) => `- [ ] ${c}`));
    lines.push(`Symptom when guilty: ${s.symptom}`, `${s.tools}`, "");
  });
  lines.push(
    "## Final evidence: the golden test set",
    "- [ ] Build 50–200 rows of: question, correct chunk, reference answer.",
    "- [ ] Correct chunk not retrieved → retrieval-side culprit (check extraction, embedding, retrieval).",
    "- [ ] Correct chunk retrieved but answer wrong → the LLM is the culprit.",
    "- [ ] Oracle test: give the LLM the correct chunk directly. Right answer → the problem is upstream.",
    "- [ ] Re-run after every change, like regression tests.",
    "",
    "## Interview answer",
    `> ${INTERVIEW_ANSWER}`,
    "",
    `Made by Arunkumar Ravichandran · https://instagram.com/arunkumarravichandran_ak${pageUrl ? ` · ${pageUrl}` : ""}`
  );
  return lines.join("\n");
}
