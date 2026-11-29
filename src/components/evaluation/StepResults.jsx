// The "Our result" part of each evaluation step, built from eval.json.
import { Metric, pct } from "./common";

export function ExtractionResult({ extraction }) {
  return (
    <>
      <div className="metrics three">
        <Metric
          name="Chunks with header/footer junk"
          value={`${extraction.header_footer_chunks}/${extraction.chunks}`}
          explain="Browser print dates, URLs and web-page buttons leaked into the text."
        />
        <Metric name="Chunks that are only junk" value={extraction.junk_only_chunks} explain="Nothing useful inside, but they still take up search slots." />
        <Metric
          name="Chunks with broken sentences"
          value={extraction.displaced_link_chunks}
          explain="Hyperlinked words were pulled out of their sentences."
        />
      </div>
      <div className="evidence-pair">
        <div>
          <span className="evidence-label">Example: a junk-only chunk</span>
          <pre className="raw">{extraction.junk_example}</pre>
        </div>
        <div>
          <span className="evidence-label">Example: link words pulled out ("Develop and improve  for…")</span>
          <pre className="raw">{extraction.displaced_example}</pre>
        </div>
      </div>
    </>
  );
}

export function ChunkingResult({ chunking }) {
  return (
    <>
      <div className="metrics">
        <Metric
          name="Facts whole in one chunk"
          value={`${chunking.evidence_intact}/${chunking.evidence_total}`}
          explain="Every golden-set evidence sentence sits inside a single chunk."
        />
        <Metric
          name="Largest chunk"
          value={`~${chunking.max_tokens_est}`}
          explain={`Tokens (${chunking.max_chars} characters ÷ 4). Limit: ${chunking.embedding_max_tokens.toLocaleString()}. Nothing is cut off.`}
        />
        <Metric name="Average chunk" value={chunking.avg_chars} explain="Characters. Settings: 1,000 per chunk, 200 overlap." />
        <Metric name="Tiny chunks" value={chunking.tiny_chunks} explain="Under 200 characters of real text, mostly page-end junk." />
        <Metric
          name="End mid-sentence"
          value={`${chunking.mid_sentence_ends}/${chunking.chunks}`}
          explain="The PDF text is hard-wrapped, so cuts land mid-sentence. The 200-character overlap covers it."
        />
      </div>
      <p className="eval-insight">
        <strong>What it tells us:</strong> chunking passes the key test: every fact we ask about is whole inside one
        chunk and nothing is truncated. The weak spots come from extraction (junk chunks) and from chunks that mix
        topics.
      </p>
    </>
  );
}

function rankTone(rank, k) {
  if (rank === null) return "miss";
  return rank <= k ? "hit" : "late";
}

export function RetrievalResult({ evalData }) {
  const { retrieval, rows, k, k_max } = evalData;
  const answerable = rows.filter((r) => r.answerable);
  const missed = answerable.filter((r) => rankTone(r.hit_rank, k) !== "hit").length;

  return (
    <>
      <div className="metrics">
        <Metric name={`Recall@${k}`} value={pct(retrieval.recall_at_k)} explain={`Correct chunk is in the top ${k}, the ones the LLM sees.`} />
        <Metric name="Recall@1" value={pct(retrieval.recall_at_1)} explain="Correct chunk is ranked first." />
        <Metric name={`Recall@${k_max}`} value={pct(retrieval.recall_at_k_max)} explain={`Correct chunk is anywhere in the top ${k_max}.`} />
        <Metric name="MRR" value={retrieval.mrr.toFixed(2)} explain="Average of 1 ÷ rank. 1.00 = always first." />
        <Metric name="Context precision" value={pct(retrieval.context_precision)} explain={`Share of the top ${k} from the right page.`} />
      </div>

      <span className="evidence-label">Rank of the correct chunk, per question</span>
      <div className="rank-strip">
        {answerable.map((r) => (
          <div key={r.id} className={`rank-pill ${rankTone(r.hit_rank, k)}`} title={r.question}>
            <span className="rank-id">{r.id}</span>
            <strong>{r.hit_rank ? `#${r.hit_rank}` : "—"}</strong>
          </div>
        ))}
      </div>
      <div className="rank-legend">
        <span><i className="hit" /> Top {k}: reaches the LLM</span>
        <span><i className="late" /> Rank {k + 1}–{k_max}: too low</span>
        <span><i className="miss" /> Not in the top {k_max}</span>
      </div>

      <p className="eval-insight">
        <strong>What it tells us:</strong> for {missed} of {answerable.length} questions the LLM never gets the right
        chunk. No prompt can fix that.
      </p>
    </>
  );
}

export function GenerationResult({ evalData }) {
  const { generation, rows, chat_model } = evalData;
  const honestMisses = rows.filter((r) => r.judge.faithfulness === "faithful" && r.judge.correctness === "incorrect").length;

  return (
    <>
      <div className="metrics three">
        <Metric name="Faithfulness" value={pct(generation.faithfulness)} explain="Every claim is backed by the context. Low = hallucination." />
        <Metric name="Answer relevancy" value={pct(generation.relevancy)} explain="It answers the question that was asked." />
        <Metric name="Correctness" value={pct(generation.correctness)} explain="It matches the reference answer." />
      </div>
      <p className="eval-insight">
        <strong>What it tells us:</strong> the model never made anything up. Correctness is lower because in{" "}
        {honestMisses} cases it honestly said "I don't know": the right chunk wasn't in its context. Faithful but
        wrong points upstream, to retrieval. (Judge: {chat_model}, temperature 0, grading yes / partly / no as 1 /
        0.5 / 0.)
      </p>
    </>
  );
}
