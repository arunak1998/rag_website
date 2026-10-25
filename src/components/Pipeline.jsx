import { useState } from "react";
import { CodeBlock, QuestionPicker, ScoreBar, SectionHeader } from "./Common";

function LoadStep({ pipeline }) {
  return (
    <>
      <p>
        <strong>PyPDFLoader</strong> opens each PDF and turns every page into a LangChain{" "}
        <code>Document</code>: the page text plus metadata like the file name and page number.
      </p>
      <div className="mini-stats">
        {pipeline.files.map((f) => (
          <div className="mini-stat" key={f.name}><strong>{f.pages}</strong> pages · {f.name}</div>
        ))}
      </div>
      <div className="block-title">Raw text of page 1</div>
      <pre className="raw">{pipeline.sample_page}…</pre>
      <CodeBlock
        title="rag.py · load_documents()"
        code={`docs = []
for pdf_path in sorted(DATA_DIR.glob("*.pdf")):
    docs.extend(PyPDFLoader(str(pdf_path)).load())`}
      />
    </>
  );
}

function ChunkStep({ pipeline }) {
  const { first, second, overlap } = pipeline.overlap_example;
  return (
    <>
      <p>
        A whole page is too big and too mixed to search well, so we cut it into chunks of up to{" "}
        <strong>{pipeline.chunk_size} characters</strong>. Neighbouring chunks share{" "}
        <strong>{pipeline.chunk_overlap} characters</strong> of overlap, so a sentence cut at the edge
        still appears whole in one of them.
      </p>
      <div className="mini-stats">
        <div className="mini-stat"><strong>{pipeline.pages}</strong> pages</div>
        <div className="mini-stat"><strong>{pipeline.chunks}</strong> chunks</div>
        <div className="mini-stat"><strong>{pipeline.avg_chunk_chars}</strong> chars on average</div>
      </div>
      <div className="block-title">Two neighbouring chunks (highlight = shared overlap)</div>
      <div className="overlap">
        <pre className="raw">
          <span className="chunk-tag">Chunk A · end</span>
          …{first.slice(-overlap.length - 250, -overlap.length)}
          <mark>{overlap}</mark>
        </pre>
        <pre className="raw">
          <span className="chunk-tag">Chunk B · start</span>
          <mark>{overlap}</mark>
          {second.slice(overlap.length, overlap.length + 250)}…
        </pre>
      </div>
      <CodeBlock
        title="rag.py · split_documents()"
        code={`splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
chunks = splitter.split_documents(docs)`}
      />
    </>
  );
}

function StoreStep({ data }) {
  const numbers = data.sample_point.vector.slice(0, 6).map((v) => v.toFixed(4)).join(", ");
  return (
    <>
      <p>
        Each chunk goes through the embedding model <strong>{data.embedding_model}</strong>, which
        turns its meaning into a list of <strong>{data.dimensions.toLocaleString()} numbers</strong>.
        Chunks about similar things get similar numbers. Qdrant stores each vector together with the
        original text.
      </p>
      <div className="embed-visual">
        <div className="embed-box">"{data.sample_point.payload.page_content.slice(0, 90)}…"</div>
        <span className="flow-arrow">→ embed →</span>
        <div className="embed-box mono">[{numbers}, … {data.dimensions - 6} more]</div>
        <span className="flow-arrow">→ store →</span>
        <div className="embed-box">Qdrant · <code>{data.collection}</code></div>
      </div>
      <CodeBlock
        title="rag.py · create_vectorstore()"
        code={`QdrantVectorStore.from_documents(
    chunks,
    embedding=get_embeddings(),   # ${data.embedding_model}
    path="qdrant_data",           # local, on-disk Qdrant
    collection_name="${data.collection}",
)`}
      />
    </>
  );
}

function RetrieveStep({ data, selected, onSelect }) {
  const item = data.questions[selected];
  return (
    <>
      <p>
        The question is embedded with the <em>same</em> model. Qdrant compares that vector with all{" "}
        {data.pipeline.chunks} stored vectors using cosine similarity and returns the{" "}
        <strong>4 closest</strong>. A higher score means closer in meaning.
      </p>
      <QuestionPicker questions={data.questions} selected={selected} onSelect={onSelect} />
      <div className="chunk-list">
        {item.with_rag.chunks.map((chunk, i) => (
          <div className="chunk static" key={chunk.id}>
            <div className="chunk-row">
              <span className="chunk-source">#{i + 1} · {chunk.source} · p.{chunk.page}</span>
              <ScoreBar score={chunk.score} />
            </div>
            <p className="chunk-text short">{chunk.text.slice(0, 180)}…</p>
          </div>
        ))}
      </div>
      <CodeBlock
        title="rag.py · get_retriever()"
        code={`retriever = vectorstore.as_retriever(search_kwargs={"k": 4})
docs = retriever.invoke(question)`}
      />
    </>
  );
}

function AnswerStep({ data }) {
  const parts = data.prompt_template.split(/(\{context\}|\{question\})/g);
  return (
    <>
      <p>
        The retrieved chunks are pasted into the prompt as <code>{"{context}"}</code>, next to the{" "}
        <code>{"{question}"}</code>. The model <strong>{data.chat_model}</strong> (temperature 0) is
        told to answer only from that context.
      </p>
      <div className="block-title">The prompt template</div>
      <pre className="raw prompt">
        {parts.map((part, i) =>
          part.startsWith("{") ? <mark key={i}>{part}</mark> : <span key={i}>{part}</span>
        )}
      </pre>
      <CodeBlock
        title="rag.py · answer_question()"
        code={`chain = PROMPT | get_llm() | StrOutputParser()
answer = chain.invoke({"context": format_docs(docs), "question": question})`}
      />
    </>
  );
}

const STEPS = [
  { name: "Load", tool: "PyPDFLoader" },
  { name: "Chunk", tool: "Text splitter" },
  { name: "Embed & store", tool: "Qdrant" },
  { name: "Retrieve", tool: "Retriever" },
  { name: "Answer", tool: "LLM" },
];

export default function Pipeline({ data, selected, onSelect }) {
  const [step, setStep] = useState(0);

  return (
    <section id="pipeline" className="section">
      <SectionHeader
        num="03"
        label="Under the hood"
        title="The pipeline, step by step"
        text="Steps 1 to 3 run once to prepare the documents. Steps 4 and 5 run for every question. Everything shown is real data from our run."
      />

      <div className="steps">
        {STEPS.map((s, i) => (
          <button key={s.name} className={`step ${i === step ? "active" : ""}`} onClick={() => setStep(i)}>
            <span className="step-num">{i + 1}</span>
            <span className="step-name">{s.name}</span>
            <span className="step-tool">{s.tool}</span>
          </button>
        ))}
      </div>

      <div className="card step-body">
        <span className={`phase ${step < 3 ? "once" : "every"}`}>
          {step < 3 ? "Runs once · ingest.py" : "Runs for every question"}
        </span>
        {step === 0 && <LoadStep pipeline={data.pipeline} />}
        {step === 1 && <ChunkStep pipeline={data.pipeline} />}
        {step === 2 && <StoreStep data={data} />}
        {step === 3 && <RetrieveStep data={data} selected={selected} onSelect={onSelect} />}
        {step === 4 && <AnswerStep data={data} />}
      </div>
    </section>
  );
}
