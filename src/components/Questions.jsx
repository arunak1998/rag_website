import { useState } from "react";
import { SectionHeader } from "./Common";
import QUESTIONS from "../data/ragQuestions";

const REEL = "From the reel";
const FILTERS = ["All", REEL, ...new Set(QUESTIONS.map((q) => q.category))];

function matches(question, filter) {
  if (filter === "All") return true;
  if (filter === REEL) return question.reel;
  return question.category === filter;
}

function QuestionRow({ q, isOpen, onToggle }) {
  return (
    <div className={`qa-item ${isOpen ? "open" : ""}`}>
      <button className="qa-row" onClick={onToggle} aria-expanded={isOpen}>
        <span className="qa-num">{q.num}</span>
        <span className="qa-question">
          <span className="qa-meta">
            <span className="qa-cat">{q.category}</span>
            {q.reel && <span className="qa-reel">Reel</span>}
          </span>
          <strong>{q.topic}</strong>
          <span>{q.question}</span>
        </span>
        <span className="qa-answer">{q.answer}</span>
        <span className="qa-toggle" aria-hidden="true">{isOpen ? "−" : "+"}</span>
      </button>

      {isOpen && (
        <div className="qa-detail">
          <div className="block-title">Explanation</div>
          <ul>
            {q.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          {q.project && (
            <p className="qa-project">
              <span>In our project</span>
              {q.project}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default function Questions() {
  const [filter, setFilter] = useState("All");
  const [openNum, setOpenNum] = useState(null);
  const visible = QUESTIONS.filter((q) => matches(q, filter));

  return (
    <section id="qa" className="section">
      <SectionHeader
        num="06"
        label="Interview prep"
        title={`${QUESTIONS.length} RAG questions, answered`}
        text="The 10 questions from the reel plus the ones interviewers ask most. Each row has a quick answer; click it for the full explanation."
      />

      <div className="chips">
        {FILTERS.map((f) => (
          <button
            key={f}
            className={`chip ${f === filter ? "active" : ""}`}
            onClick={() => {
              setFilter(f);
              setOpenNum(null);
            }}
          >
            {f} <span className="chip-count">{QUESTIONS.filter((q) => matches(q, f)).length}</span>
          </button>
        ))}
      </div>

      <div className="qa-table">
        <div className="qa-head">
          <span>#</span>
          <span>Question</span>
          <span>Quick answer</span>
          <span />
        </div>
        {visible.map((q) => (
          <QuestionRow
            key={q.num}
            q={q}
            isOpen={openNum === q.num}
            onToggle={() => setOpenNum(openNum === q.num ? null : q.num)}
          />
        ))}
      </div>
    </section>
  );
}
