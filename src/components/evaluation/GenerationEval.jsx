import { EvalStep, Metric, pct } from "./common";

export default function GenerationEval({ evalData }) {
  const { generation, rows, chat_model } = evalData;
  const honestMisses = rows.filter(
    (r) => r.judge.faithfulness === "faithful" && r.judge.correctness === "incorrect"
  ).length;

  return (
    <EvalStep num="2" title="Generation evaluation" question="Is the answer faithful, relevant and correct?">
      <p className="eval-text">
        Now we run the full app: top {evalData.k} chunks + question → answer. A second LLM call acts as the{" "}
        <strong>judge</strong> ({chat_model}, temperature 0). It sees the question, the context, the answer and
        the reference answer, and grades each answer as yes, partly or no (scored 1, 0.5 or 0). Tools like RAGAS
        and DeepEval automate this same LLM-as-judge idea.
      </p>

      <div className="metrics three">
        <Metric name="Faithfulness" value={pct(generation.faithfulness)} explain="Every claim is supported by the context. Low = hallucination." />
        <Metric name="Answer relevancy" value={pct(generation.relevancy)} explain="It actually answers the question asked." />
        <Metric name="Correctness" value={pct(generation.correctness)} explain="It matches the reference answer." />
      </div>

      <p className="eval-insight">
        <strong>What it tells us:</strong> the model never made things up: faithfulness is{" "}
        {pct(generation.faithfulness)}. Yet correctness is only {pct(generation.correctness)}. In {honestMisses}{" "}
        cases the model honestly said "I don't know" because the right chunk wasn't in its context. Faithful but
        wrong usually points upstream, to retrieval.
      </p>
    </EvalStep>
  );
}
