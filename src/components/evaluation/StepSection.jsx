import { StatusPill } from "./common";

// One evaluation step, always in the same reading order:
// what it means → what to check → our result → fix → what to say in an interview.
export default function StepSection({ number, step, status, fix, children }) {
  return (
    <section id={step.id} className="eval-step">
      <header className="eval-step-head">
        <span className="eval-step-num">{number}</span>
        <div className="eval-step-title">
          <span className="eval-step-flow">{step.flow}</span>
          <h2>{step.name}</h2>
          <p className="eval-step-q">{step.question}</p>
        </div>
        <StatusPill status={status} />
      </header>

      <p className="eval-text">{step.what}</p>

      <div className="eval-block">
        <span className="block-title">What to check</span>
        <ul className="eval-checks">
          {step.checks.map((check) => (
            <li key={check}>{check}</li>
          ))}
        </ul>
      </div>

      <div className="eval-block">
        <span className="block-title">Our result</span>
        {children}
      </div>

      {fix && (
        <p className="eval-fix">
          <span>Fix</span>
          {fix}
        </p>
      )}

      <p className="eval-interview">
        <span>Say it in an interview</span>"{step.interview}"
      </p>
      <p className="eval-tools">Tools: {step.tools}</p>
    </section>
  );
}
