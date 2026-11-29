import { useState } from "react";
import CopyButton from "../CopyButton";
import { INTERVIEW_ANSWER, INTERVIEW_QA, checklistMarkdown } from "../../data/evalGuide";

export default function InterviewPrep() {
  const [open, setOpen] = useState(0);

  return (
    <section id="interview" className="eval-step">
      <header className="eval-step-head">
        <span className="eval-step-num">★</span>
        <div className="eval-step-title">
          <span className="eval-step-flow">interview prep</span>
          <h2>Explain it in an interview</h2>
          <p className="eval-step-q">The questions you'll get about RAG evaluation, answered.</p>
        </div>
      </header>

      <div className="interview-box">
        <span className="block-title">The 30-second answer</span>
        <blockquote>{INTERVIEW_ANSWER}</blockquote>
        <CopyButton getText={() => INTERVIEW_ANSWER} label="Copy answer" />
      </div>

      <div className="interview-qa">
        {INTERVIEW_QA.map((item, i) => (
          <div key={item.q} className={`iq ${open === i ? "open" : ""}`}>
            <button className="iq-q" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
              <span>{item.q}</span>
              <span className="iq-toggle" aria-hidden="true">{open === i ? "−" : "+"}</span>
            </button>
            {open === i && <p className="iq-a">{item.a}</p>}
          </div>
        ))}
      </div>

      <div className="guide-actions">
        <CopyButton
          getText={() => checklistMarkdown(window.location.origin + window.location.pathname)}
          label="Copy the full checklist"
          className="primary"
        />
      </div>
    </section>
  );
}
