import { EvalStep, Metric, pct } from "./common";

function rankTone(rank, k) {
  if (rank === null) return "miss";
  return rank <= k ? "hit" : "late";
}

export default function RetrievalEval({ evalData }) {
  const { retrieval, rows, k, k_max } = evalData;
  const answerable = rows.filter((r) => r.answerable);
  const missed = answerable.filter((r) => rankTone(r.hit_rank, k) !== "hit").length;

  return (
    <EvalStep num="1" title="Retrieval evaluation" question="Did we fetch the correct chunk?">
      <p className="eval-text">
        For each answerable question we ask Qdrant for the top {k_max} chunks and look for the correct chunk.
        Our app sends the <strong>top {k}</strong> to the LLM, so anything ranked lower never reaches it. No LLM
        is involved here, so this tells you whether retrieval works on its own.
      </p>

      <div className="metrics">
        <Metric name={`Recall@${k}`} value={pct(retrieval.recall_at_k)} explain={`Correct chunk is in the top ${k} (what the LLM sees).`} />
        <Metric name="Recall@1" value={pct(retrieval.recall_at_1)} explain="Correct chunk is ranked first." />
        <Metric name={`Recall@${k_max}`} value={pct(retrieval.recall_at_k_max)} explain={`Correct chunk is anywhere in the top ${k_max}.`} />
        <Metric name="MRR" value={retrieval.mrr.toFixed(2)} explain="Average of 1 ÷ rank. 1.00 means always ranked first." />
        <Metric name="Context precision" value={pct(retrieval.context_precision)} explain={`Share of the top ${k} that comes from the right page.`} />
      </div>

      <div className="block-title">Rank of the correct chunk, per question</div>
      <div className="rank-strip">
        {answerable.map((r) => (
          <div key={r.id} className={`rank-pill ${rankTone(r.hit_rank, k)}`} title={r.question}>
            <span className="rank-id">{r.id}</span>
            <strong>{r.hit_rank ? `#${r.hit_rank}` : "—"}</strong>
          </div>
        ))}
      </div>
      <div className="rank-legend">
        <span><i className="hit" /> In the top {k}: reaches the LLM</span>
        <span><i className="late" /> Ranked {k + 1}–{k_max}: found, but too low</span>
        <span><i className="miss" /> Not in the top {k_max}</span>
      </div>

      <p className="eval-insight">
        <strong>What it tells us:</strong> for {missed} of {answerable.length} questions the LLM never gets the
        right chunk. No prompt can fix that: these are
        retrieval-side problems.
      </p>
    </EvalStep>
  );
}
