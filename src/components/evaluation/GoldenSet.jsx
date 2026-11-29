export default function GoldenSet({ evalData }) {
  const { rows, golden_size, answerable } = evalData;
  const example = rows[1];

  return (
    <section id="golden" className="eval-step">
      <header className="eval-step-head">
        <span className="eval-step-num">0</span>
        <div className="eval-step-title">
          <span className="eval-step-flow">before anything else</span>
          <h2>Ground truth: the golden test set</h2>
          <p className="eval-step-q">What does a correct answer look like?</p>
        </div>
      </header>

      <p className="eval-text">
        You can't measure "right" without knowing the right answer. We wrote <strong>{golden_size} questions</strong>{" "}
        about the two PDFs. For each one we copied the <strong>evidence sentence</strong> straight from the document
        (the chunk holding it is the <em>correct chunk</em>) and wrote a <strong>reference answer</strong>.{" "}
        {golden_size - answerable} questions can't be answered from the documents, to test that the model says "I
        don't know".
      </p>

      <div className="golden-sample">
        <span className="block-title">One row of the golden set</span>
        <dl>
          <dt>Question</dt>
          <dd>{example.question}</dd>
          <dt>Evidence (identifies the correct chunk)</dt>
          <dd className="mono">"{example.evidence[0]}"</dd>
          <dt>Reference answer</dt>
          <dd>{example.reference_answer}</dd>
        </dl>
      </div>

      <details className="golden-all">
        <summary>Show all {golden_size} questions</summary>
        <div className="table-wrap">
          <table className="golden-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Question</th>
                <th>Where the answer is</th>
                <th>Reference answer</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="mono">{r.id}</td>
                  <td>{r.question}</td>
                  <td>
                    {r.answerable ? (
                      [...new Set(r.evidence_pages.map((p) => `${p.source} p.${p.page}`))].join(", ")
                    ) : (
                      <span className="muted">Not in the documents</span>
                    )}
                  </td>
                  <td>{r.reference_answer}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
