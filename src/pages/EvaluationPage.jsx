import evalData from "../data/eval.json";
import { FIXES, STEPS } from "../data/evalGuide";
import { mainCulprit, pct } from "../components/evaluation/common";
import GoldenSet from "../components/evaluation/GoldenSet";
import StepSection from "../components/evaluation/StepSection";
import { ChunkingResult, ExtractionResult, GenerationResult, RetrievalResult } from "../components/evaluation/StepResults";
import Diagnosis from "../components/evaluation/Diagnosis";
import InterviewPrep from "../components/evaluation/InterviewPrep";

// Status pill for each step, worked out from the results.
function stepStatuses(data) {
  const { extraction, chunking, end_to_end: e2e } = data;
  const culprit = mainCulprit(e2e);
  return {
    extraction: extraction.header_footer_chunks > 0 ? { tone: "bad", label: "Needs cleanup" } : { tone: "good", label: "Clean" },
    chunking:
      chunking.evidence_intact === chunking.evidence_total && chunking.max_tokens_est <= chunking.embedding_max_tokens
        ? { tone: "good", label: "Passed" }
        : { tone: "bad", label: "Needs work" },
    retrieval: !e2e.culprit_retrieval
      ? { tone: "good", label: "Passed" }
      : culprit === "retrieval"
        ? { tone: "bad", label: "Main culprit" }
        : { tone: "warn", label: `${e2e.culprit_retrieval} issue(s)` },
    generation: !e2e.culprit_llm
      ? { tone: "good", label: "Passed" }
      : culprit === "the LLM"
        ? { tone: "bad", label: "Main culprit" }
        : { tone: "warn", label: `${e2e.culprit_llm} minor issue${e2e.culprit_llm > 1 ? "s" : ""}` },
  };
}

const RESULTS = {
  extraction: (data) => <ExtractionResult extraction={data.extraction} />,
  chunking: (data) => <ChunkingResult chunking={data.chunking} />,
  retrieval: (data) => <RetrievalResult evalData={data} />,
  generation: (data) => <GenerationResult evalData={data} />,
};

function Scoreboard({ data, statuses }) {
  const { retrieval, generation, end_to_end: e2e, golden_size, extraction, chunking, k } = data;
  const tiles = [
    { id: "extraction", value: `${extraction.header_footer_chunks}/${extraction.chunks}`, sub: "chunks with junk text" },
    { id: "chunking", value: `${chunking.evidence_intact}/${chunking.evidence_total}`, sub: "facts whole in one chunk" },
    { id: "retrieval", value: pct(retrieval.recall_at_k), sub: `Recall@${k}` },
    { id: "generation", value: pct(generation.correctness), sub: `correct · ${pct(generation.faithfulness)} faithful` },
  ];

  return (
    <>
      <div className="scoreboard">
        {tiles.map((t, i) => (
          <a className={`score-tile s-${statuses[t.id].tone}`} href={`#${t.id}`} key={t.id}>
            <span className="score-label">{i + 1} · {STEPS[i].name}</span>
            <strong>{t.value}</strong>
            <span className="score-sub">{t.sub}</span>
          </a>
        ))}
      </div>
      <p className="overall">
        Overall: <strong>{e2e.pass} of {golden_size}</strong> questions pass. Main culprit:{" "}
        <strong>{mainCulprit(e2e)}</strong> ({Math.max(e2e.culprit_retrieval, e2e.culprit_llm)} of{" "}
        {e2e.culprit_retrieval + e2e.culprit_llm} problems).
      </p>
    </>
  );
}

export default function EvaluationPage() {
  const statuses = stepStatuses(evalData);

  return (
    <main className="eval-page">
      <header className="eval-hero">
        <span className="section-label">RAG evaluation · step by step</span>
        <h1>RAG gave a wrong answer. Who's the culprit?</h1>
        <p className="lead">
          Don't blame the LLM first. Investigate the pipeline in order, against answers you know are right. Here is
          the full investigation on our own RAG, with real results.
        </p>
        <div className="lineup">
          {STEPS.map((s, i) => (
            <a className="lineup-item" href={`#${s.id}`} key={s.id}>
              {i > 0 && <span className="flow-arrow">→</span>}
              <span className={`lineup-chip ${i === STEPS.length - 1 ? "last" : ""}`}>{s.chip}</span>
            </a>
          ))}
        </div>
        <Scoreboard data={evalData} statuses={statuses} />
        <p className="muted small">
          Measured on {evalData.captured_on} with <code>evaluate.py</code>: {evalData.chat_model},{" "}
          {evalData.embedding_model}, top {evalData.k}, {evalData.golden_size} ground-truth questions.
        </p>
      </header>

      <GoldenSet evalData={evalData} />

      {STEPS.map((step, i) => (
        <StepSection key={step.id} number={i + 1} step={step} status={statuses[step.id]} fix={FIXES[step.id]}>
          {RESULTS[step.id](evalData)}
        </StepSection>
      ))}

      <Diagnosis evalData={evalData} />
      <InterviewPrep />
    </main>
  );
}
