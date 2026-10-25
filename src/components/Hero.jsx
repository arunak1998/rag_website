import { REPO_URL } from "./Common";

export default function Hero({ data }) {
  const { pipeline, dimensions } = data;
  const stats = [
    [pipeline.files.length, "documents"],
    [pipeline.pages, "pages"],
    [pipeline.chunks, "chunks"],
    [dimensions.toLocaleString(), "numbers per vector"],
  ];

  return (
    <header className="hero">
      <span className="eyebrow">✦ Retrieval-Augmented Generation, step by step</span>
      <h1>
        Same question.
        <br />
        <span className="text-red">Without RAG</span> vs <span className="text-green">With RAG</span>.
      </h1>
      <p className="lead">
        An AI model only knows what it saw during training. RAG lets it look things up in{" "}
        <em>your</em> documents before it answers. Watch one model answer questions about Meta's
        Privacy Policy and Instagram's Terms of Use, first on its own and then with our documents.
      </p>
      <div className="hero-actions">
        <a className="btn primary" href="#demo">Run the demo →</a>
        <a className="btn" href="#vectordb">See the vector database</a>
        <a className="btn" href={REPO_URL} target="_blank" rel="noreferrer">View the code ↗</a>
      </div>
      <div className="stats">
        {stats.map(([value, label]) => (
          <div className="stat" key={label}>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </header>
  );
}
