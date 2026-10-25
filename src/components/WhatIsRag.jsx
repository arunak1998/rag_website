import { SectionHeader } from "./Common";

const RAG_STEPS = [
  { letter: "R", name: "Retrieve", text: "Search your documents for the passages most related to the question." },
  { letter: "A", name: "Augment", text: "Paste those passages into the prompt, right next to the question." },
  { letter: "G", name: "Generate", text: "The model writes its answer from that context, and you can see the sources." },
];

const PROBLEMS = [
  {
    title: "It's out of date",
    without: "A model learns from data up to its training cutoff. Meta's policy was updated on July 23, 2026.",
    with: "RAG reads the current PDF, so the answer matches today's document.",
  },
  {
    title: "It makes things up",
    without: "When it doesn't know, a model often guesses with full confidence. This is called hallucination.",
    with: "The answer has to come from the retrieved text, or the model says \"I don't know\".",
  },
  {
    title: "It shows no sources",
    without: "Even a correct answer can't be checked. Where did it come from?",
    with: "Every answer comes with the exact chunks and page numbers it used.",
  },
  {
    title: "It never saw your data",
    without: "Internal docs, contracts and policies were never in its training data.",
    with: "Any document you load becomes searchable, with no retraining.",
  },
];

function Flow({ title, tone, boxes }) {
  return (
    <div className={`flow tone-${tone}`}>
      <div className="flow-title">{title}</div>
      <div className="flow-row">
        {boxes.map((box, i) => (
          <div className="flow-item" key={box}>
            {i > 0 && <span className="flow-arrow">→</span>}
            <span className={`flow-box ${i === boxes.length - 1 ? "last" : ""}`}>{box}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function WhatIsRag() {
  return (
    <section id="idea" className="section">
      <SectionHeader
        num="01"
        label="The idea"
        title="What is RAG?"
        text="RAG stands for Retrieval-Augmented Generation. Instead of hoping the model remembers the answer, we find the right pages first and hand them to the model with the question. It's an open-book exam instead of a closed-book one."
      />

      <div className="rag-steps">
        {RAG_STEPS.map((step) => (
          <div className="card rag-step" key={step.name}>
            <span className="rag-letter">{step.letter}</span>
            <h3>{step.name}</h3>
            <p>{step.text}</p>
          </div>
        ))}
      </div>

      <div className="flows">
        <Flow title="Without RAG" tone="red" boxes={["Question", "LLM", "Answer from memory"]} />
        <Flow
          title="With RAG"
          tone="green"
          boxes={["Question", "Retriever (Qdrant)", "Top 4 chunks", "LLM", "Answer + sources"]}
        />
      </div>

      <h3 className="sub-title">Why it matters</h3>
      <div className="problems">
        {PROBLEMS.map((p) => (
          <div className="card problem" key={p.title}>
            <h4>{p.title}</h4>
            <p className="problem-line bad"><span>✗</span>{p.without}</p>
            <p className="problem-line good"><span>✓</span>{p.with}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
