import CopyButton from "../CopyButton";
import { INTERVIEW_ANSWER, SUSPECTS, checklistMarkdown } from "../../data/evalGuide";

export default function EvalChecklist() {
  return (
    <div className="eval-guide">
      <h3 className="sub-title">Do this on your own RAG: the 4-suspect checklist</h3>
      <p className="eval-text">
        Check the suspects in pipeline order. The LLM is the last suspect, not the first.
      </p>

      <div className="suspects">
        {SUSPECTS.map((s, i) => (
          <div className="suspect-card" key={s.id}>
            <span className="suspect-no">Suspect {i + 1}</span>
            <h4>{s.name}</h4>
            <span className="suspect-flow">{s.flow}</span>
            <ul>
              {s.checks.map((check) => (
                <li key={check}>{check}</li>
              ))}
            </ul>
            <p className="suspect-symptom"><b>Guilty if:</b> {s.symptom}</p>
            <p className="suspect-tools">{s.tools}</p>
          </div>
        ))}
      </div>

      <div className="guide-actions">
        <CopyButton getText={() => checklistMarkdown(window.location.href.split("#")[0])} label="Copy checklist" className="primary" />
      </div>

      <div className="interview-box">
        <span className="block-title">Interview answer</span>
        <blockquote>{INTERVIEW_ANSWER}</blockquote>
        <CopyButton getText={() => INTERVIEW_ANSWER} label="Copy answer" />
      </div>
    </div>
  );
}
