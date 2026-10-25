// Small pieces shared by several sections.

export const REPO_URL = "https://github.com/arunak1998/Rag_V1";

export function SectionHeader({ num, label, title, text }) {
  return (
    <div className="section-header">
      <span className="section-label">{num} · {label}</span>
      <h2>{title}</h2>
      {text && <p className="lead">{text}</p>}
    </div>
  );
}

export function QuestionPicker({ questions, selected, onSelect }) {
  return (
    <div className="chips">
      {questions.map((q, i) => (
        <button
          key={q.question}
          className={`chip ${i === selected ? "active" : ""}`}
          onClick={() => onSelect(i)}
        >
          {q.question}
        </button>
      ))}
    </div>
  );
}

export function CodeBlock({ code, title }) {
  return (
    <div className="code">
      {title && <div className="code-title">{title}</div>}
      <pre>{code}</pre>
    </div>
  );
}

export function ScoreBar({ score }) {
  return (
    <span className="score">
      <span className="score-track">
        <span className="score-fill" style={{ width: `${score * 100}%` }} />
      </span>
      {score.toFixed(3)}
    </span>
  );
}
