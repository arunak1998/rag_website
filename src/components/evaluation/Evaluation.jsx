import { SectionHeader } from "../Common";
import evalData from "../../data/eval.json";
import { SUSPECTS } from "../../data/evalGuide";
import { mainCulprit, pct } from "./common";
import GoldenSet from "./GoldenSet";
import RetrievalEval from "./RetrievalEval";
import GenerationEval from "./GenerationEval";
import EndToEndEval from "./EndToEndEval";
import EvalChecklist from "./EvalChecklist";

function Lineup() {
  return (
    <div className="lineup">
      {SUSPECTS.map((s, i) => (
        <div className="lineup-item" key={s.id}>
          {i > 0 && <span className="flow-arrow">→</span>}
          <span className={`lineup-chip ${s.id === "llm" ? "last" : ""}`}>{s.chip}</span>
        </div>
      ))}
      <span className="lineup-note">The LLM is the last suspect.</span>
    </div>
  );
}

function Scoreboard({ data }) {
  const { retrieval, generation, end_to_end: e2e, k, golden_size } = data;
  const culprit = mainCulprit(e2e);
  const culpritCount = culprit === "retrieval" ? e2e.culprit_retrieval : e2e.culprit_llm;
  const problems = e2e.culprit_retrieval + e2e.culprit_llm;
  const tiles = [
    { label: "Retrieval", value: pct(retrieval.recall_at_k), sub: `Recall@${k}: correct chunk reaches the LLM` },
    { label: "Generation", value: pct(generation.correctness), sub: `Correctness · faithfulness ${pct(generation.faithfulness)}` },
    { label: "End-to-end", value: `${e2e.pass}/${golden_size}`, sub: `Pass · main culprit: ${culprit} (${culpritCount} of ${problems})` },
  ];

  return (
    <div className="scoreboard">
      {tiles.map((t) => (
        <div className="score-tile" key={t.label}>
          <span className="score-label">{t.label}</span>
          <strong>{t.value}</strong>
          <span className="score-sub">{t.sub}</span>
        </div>
      ))}
    </div>
  );
}

export default function Evaluation() {
  return (
    <section id="evaluation" className="section">
      <SectionHeader
        num="06"
        label="Evaluation"
        title="Is our RAG actually right? We measured it."
        text="Evaluation means checking answers against ground truth: answers you already know are correct. When an answer is wrong, don't blame the LLM first. Investigate the pipeline in order."
      />

      <Lineup />
      <Scoreboard data={evalData} />
      <p className="muted small">
        Real results from our app ({evalData.chat_model}, {evalData.embedding_model}, top {evalData.k}) on{" "}
        {evalData.golden_size} ground-truth questions, measured on {evalData.captured_on} with{" "}
        <code>evaluate.py</code>.
      </p>

      <GoldenSet evalData={evalData} />
      <RetrievalEval evalData={evalData} />
      <GenerationEval evalData={evalData} />
      <EndToEndEval evalData={evalData} />
      <EvalChecklist />
    </section>
  );
}
