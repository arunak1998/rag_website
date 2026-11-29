// Small pieces shared by the evaluation parts.

export const pct = (value) => `${Math.round(value * 100)}%`;

// "retrieval" or "llm": whichever caused more of the failures.
export const mainCulprit = (e2e) => (e2e.culprit_retrieval >= e2e.culprit_llm ? "retrieval" : "the LLM");

export function EvalStep({ num, title, question, children }) {
  return (
    <div className="eval-step">
      <div className="eval-step-head">
        <span className="eval-step-num">{num}</span>
        <div>
          <h3>{title}</h3>
          <p className="eval-step-q">{question}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

export function Metric({ name, value, explain }) {
  return (
    <div className="metric">
      <strong>{value}</strong>
      <span className="metric-name">{name}</span>
      <span className="metric-explain">{explain}</span>
    </div>
  );
}

const VERDICT_LABELS = { pass: "Pass", partial: "Partial", fail: "Fail" };
const CULPRIT_LABELS = { retrieval: "Retrieval side", llm: "LLM" };

export function VerdictBadge({ verdict }) {
  return <span className={`eval-verdict v-${verdict}`}>{VERDICT_LABELS[verdict]}</span>;
}

export function CulpritChip({ culprit }) {
  if (!culprit) return <span className="culprit-chip none">No culprit</span>;
  return <span className={`culprit-chip c-${culprit}`}>Culprit: {CULPRIT_LABELS[culprit]}</span>;
}
