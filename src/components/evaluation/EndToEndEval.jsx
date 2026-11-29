import { CulpritChip, EvalStep, VerdictBadge } from "./common";
import { FIXES } from "../../data/evalGuide";

function DecisionFlow({ k }) {
  return (
    <div className="decision">
      <div className="decision-q">Is the correct chunk in the top {k}?</div>
      <div className="decision-branches">
        <div className="branch b-no">
          <span className="branch-label">No</span>
          <strong>Retrieval-side culprit</strong>
          <p>Investigate in order: EXTRACT → EMBED → RETRIEVE.</p>
        </div>
        <div className="branch b-yes">
          <span className="branch-label">Yes</span>
          <strong>Is the answer correct?</strong>
          <p>No → the <b>LLM</b> is the culprit. Yes → pass.</p>
        </div>
      </div>
      <div className="decision-oracle">
        <strong>Oracle test</strong>: give the LLM <em>only</em> the correct chunk. A right answer proves the LLM is
        fine and the problem is upstream.
      </div>
    </div>
  );
}

function HealthChecks({ health }) {
  return (
    <div className="health">
      <div className="health-card bad">
        <span className="health-suspect">Suspect 1 · Extraction</span>
        <strong>
          {health.header_footer_chunks} of {health.chunks} chunks contain page headers or footers
        </strong>
        <p>
          {health.junk_only_chunks} chunks are <em>only</em> junk, e.g.{" "}
          <code>{health.junk_example.split("\n")[0]}</code>. {health.displaced_link_chunks} chunks have hyperlinked
          words pulled out of their sentences.
        </p>
      </div>
      <div className="health-card good">
        <span className="health-suspect">Suspect 2 · Embedding</span>
        <strong>No chunk is truncated</strong>
        <p>
          Longest chunk: {health.max_chunk_chars} characters ≈ {health.max_chunk_tokens_est} tokens, well under the
          embedding model's {health.embedding_max_tokens.toLocaleString()}-token limit (estimated at ~4 characters per
          token).
        </p>
      </div>
    </div>
  );
}

function ResultRow({ row }) {
  return (
    <details className={`e2e-row v-${row.verdict}`}>
      <summary>
        <span className="mono e2e-id">{row.id}</span>
        <span className="e2e-q">{row.question}</span>
        <span className="e2e-tags">
          <VerdictBadge verdict={row.verdict} />
          <CulpritChip culprit={row.culprit} />
        </span>
      </summary>
      <div className="e2e-detail">
        <p className="e2e-note">{row.note}</p>
        <dl>
          <dt>Our RAG answered</dt>
          <dd>{row.answer}</dd>
          <dt>Reference answer</dt>
          <dd>{row.reference_answer}</dd>
          <dt>Judge</dt>
          <dd>{row.judge.reason}</dd>
          {row.oracle && (
            <>
              <dt>Oracle test (correct chunk only)</dt>
              <dd>
                <span className={`oracle o-${row.oracle.correctness}`}>{row.oracle.correctness}</span> {row.oracle.answer}
              </dd>
            </>
          )}
        </dl>
      </div>
    </details>
  );
}

export default function EndToEndEval({ evalData }) {
  const { end_to_end: e2e, rows, golden_size, health, k } = evalData;
  const problems = e2e.culprit_retrieval + e2e.culprit_llm;

  return (
    <EvalStep num="3" title="End-to-end: find the culprit" question="When an answer is wrong, which suspect did it?">
      <p className="eval-text">
        This is the investigation from the reel. Combine the two evaluations above for every question and follow
        the evidence:
      </p>
      <DecisionFlow k={k} />

      <div className="e2e-summary">
        <div><strong className="text-green">{e2e.pass}</strong> pass</div>
        <div><strong className="text-amber">{e2e.partial}</strong> partial</div>
        <div><strong className="text-red">{e2e.fail}</strong> fail</div>
        <div className="e2e-verdict">
          Of {problems} problems, <strong>retrieval</strong> caused {e2e.culprit_retrieval} and the{" "}
          <strong>LLM</strong> caused {e2e.culprit_llm}.
        </div>
      </div>

      <div className="block-title">All {golden_size} questions (tap a row for the evidence)</div>
      <div className="e2e-list">
        {rows.map((row) => (
          <ResultRow key={row.id} row={row} />
        ))}
      </div>

      <h4 className="eval-subhead">Checking suspects 1 and 2 on our data</h4>
      <HealthChecks health={health} />

      <h4 className="eval-subhead">What we'd fix next, based on this evidence</h4>
      <ol className="fixes-list">
        {FIXES.map((f) => (
          <li key={f.finding}>
            <span className="fix-suspect">{f.suspect}</span>
            <p>{f.finding}</p>
            <p className="fix-action">→ {f.fix}</p>
          </li>
        ))}
      </ol>
    </EvalStep>
  );
}
