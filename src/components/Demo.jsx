import { useEffect, useState } from "react";
import { QuestionPicker, ScoreBar, SectionHeader } from "./Common";
import Answer from "./Answer";
import useTypewriter from "../useTypewriter";
import VERDICTS from "../data/verdicts";

function ResultPanel({ title, tone, given, answer, verdict, hasRun, children }) {
  const { shown, done } = useTypewriter(answer, hasRun);

  return (
    <div className={`panel tone-${tone}`}>
      <div className="panel-head">
        <h3>{title}</h3>
        <span className="given">{given}</span>
      </div>

      {children}

      <div className="panel-block">
        <div className="block-title">Model's answer</div>
        {hasRun ? (
          <Answer text={shown} />
        ) : (
          <p className="muted">Press Run to send it to the model.</p>
        )}
      </div>

      {done && (
        <div className={`verdict tone-${verdict.tone}`}>
          <span className="verdict-badge">{verdict.label}</span>
          <p>{verdict.note}</p>
        </div>
      )}
    </div>
  );
}

function RetrievedChunks({ chunks, hasRun }) {
  return (
    <div className="panel-block">
      <div className="block-title">Retrieved from Qdrant (top {chunks.length})</div>
      {hasRun ? (
        <div className="chunk-list">
          {chunks.map((chunk, i) => (
            <details className="chunk" key={chunk.id} style={{ animationDelay: `${i * 90}ms` }}>
              <summary>
                <span className="chunk-source">{chunk.source} · p.{chunk.page}</span>
                <ScoreBar score={chunk.score} />
              </summary>
              <p className="chunk-text">{chunk.text}</p>
            </details>
          ))}
        </div>
      ) : (
        <p className="muted">Chunks appear here after Run.</p>
      )}
    </div>
  );
}

export default function Demo({ data, selected, onSelect }) {
  const [hasRun, setHasRun] = useState(false);
  const item = data.questions[selected];
  const verdict = VERDICTS[selected];

  useEffect(() => setHasRun(false), [selected]);

  return (
    <section id="demo" className="section">
      <SectionHeader
        num="02"
        label="Live demo"
        title="Same question, two ways"
        text="Pick a question and press Run. The left side sends only the question to the model. The right side first retrieves 4 chunks from our documents and sends them along."
      />

      <QuestionPicker questions={data.questions} selected={selected} onSelect={onSelect} />

      <div className="asked">
        <div>
          <span className="muted small">You asked</span>
          <p className="asked-q">{item.question}</p>
        </div>
        <button className="btn primary" onClick={() => setHasRun(true)} disabled={hasRun}>
          {hasRun ? "Sent ✓" : "Run ▶"}
        </button>
      </div>

      <div className="compare">
        <ResultPanel
          title="Without RAG"
          tone="red"
          given={`Just the question · ~${item.without_rag.tokens} tokens`}
          answer={item.without_rag.answer}
          verdict={verdict.without}
          hasRun={hasRun}
        />
        <ResultPanel
          title="With RAG"
          tone="green"
          given={`Question + ${item.with_rag.chunks.length} chunks · ~${item.with_rag.tokens} tokens`}
          answer={item.with_rag.answer}
          verdict={verdict.with}
          hasRun={hasRun}
        >
          <RetrievedChunks chunks={item.with_rag.chunks} hasRun={hasRun} />
        </ResultPanel>
      </div>

      <p className="muted small center">
        Real answers from {data.chat_model}, recorded on {data.captured_on} with the exact prompt and
        context shown, then replayed here.
      </p>
    </section>
  );
}
