import { CulpritChip, VerdictBadge } from "./common";

function DecisionFlow({ k }) {
  return (
    <div className="decision">
      <div className="decision-q">Is the correct chunk in the top {k}?</div>
      <div className="decision-branches">
        <div className="branch b-no">
          <span className="branch-label">No</span>
          <strong>Retrieval-side culprit</strong>
          <p>Check in order: extraction → chunking → retrieval.</p>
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

export default function Diagnosis({ evalData }) {
  const { end_to_end: e2e, rows, golden_size, k } = evalData;
  const problems = e2e.culprit_retrieval + e2e.culprit_llm;

  return (
    <section id="culprit" className="eval-step">
      <header className="eval-step-head">
        <span className="eval-step-num">5</span>
        <div className="eval-step-title">
          <span className="eval-step-flow">all steps together</span>
          <h2>Find the culprit</h2>
          <p className="eval-step-q">When an answer is wrong, which step caused it?</p>
        </div>
      </header>

      <p className="eval-text">
        Combine the retrieval and generation results for every golden question and follow the evidence:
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

      <span className="block-title">All {golden_size} questions (tap a row for the evidence)</span>
      <div className="e2e-list">
        {rows.map((row) => (
          <ResultRow key={row.id} row={row} />
        ))}
      </div>
    </section>
  );
}
