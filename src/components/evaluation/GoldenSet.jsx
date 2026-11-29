import { EvalStep } from "./common";

export default function GoldenSet({ evalData }) {
  const { rows, golden_size, answerable } = evalData;

  return (
    <EvalStep num="0" title="The ground truth: a golden test set" question="What does a correct answer look like?">
      <p className="eval-text">
        You can't measure "right" without knowing the right answer. So first we wrote{" "}
        <strong>{golden_size} test questions</strong> about the two PDFs. For each one we copied the{" "}
        <strong>evidence sentence</strong> straight from the document (the chunk that holds it is the{" "}
        <em>correct chunk</em>) and wrote a <strong>reference answer</strong>. {golden_size - answerable} questions
        are deliberately not answerable from the documents, to test whether the model says "I don't know".
      </p>

      <div className="golden-sample">
        <span className="block-title">One row of the golden set</span>
        <dl>
          <dt>Question</dt>
          <dd>{rows[1].question}</dd>
          <dt>Evidence (finds the correct chunk)</dt>
          <dd className="mono">"{rows[1].evidence[0]}"</dd>
          <dt>Reference answer</dt>
          <dd>{rows[1].reference_answer}</dd>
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
                    {r.answerable
                      ? [...new Set(r.evidence_pages.map((p) => `${p.source} p.${p.page}`))].join(", ")
                      : <span className="muted">Not in the documents</span>}
                  </td>
                  <td>{r.reference_answer}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </EvalStep>
  );
}
