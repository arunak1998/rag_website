import { useEffect, useRef, useState } from "react";
import { QuestionPicker, SectionHeader } from "./Common";

// Draws all vector values as a grid of coloured cells: purple = positive, teal = negative.
function VectorHeatmap({ vector }) {
  const canvasRef = useRef(null);
  const cols = 64;
  const rows = Math.ceil(vector.length / cols);

  useEffect(() => {
    const ctx = canvasRef.current.getContext("2d");
    const maxAbs = Math.max(...vector.map(Math.abs));
    vector.forEach((value, i) => {
      const strength = Math.min(1, Math.abs(value) / (maxAbs * 0.5));
      ctx.fillStyle = value >= 0 ? `rgba(139,124,255,${strength})` : `rgba(79,209,197,${strength})`;
      ctx.fillRect((i % cols) * 6, Math.floor(i / cols) * 6, 5, 5);
    });
  }, [vector, rows]);

  return <canvas ref={canvasRef} className="heatmap" width={cols * 6} height={rows * 6} />;
}

function PointCard({ point, dimensions }) {
  const { page_content, metadata } = point.payload;
  const first = point.vector.slice(0, 4).map((v) => v.toFixed(4)).join(", ");

  return (
    <div className="point-grid">
      <pre className="json">
        {"{\n"}
        {"  "}<span className="j-key">"id"</span>: <span className="j-str">"{point.id}"</span>,{"\n"}
        {"  "}<span className="j-key">"vector"</span>: [<span className="j-num">{first}</span>,{" "}
        <span className="j-dim">… {dimensions} numbers</span>],{"\n"}
        {"  "}<span className="j-key">"payload"</span>: {"{\n"}
        {"    "}<span className="j-key">"page_content"</span>:{" "}
        <span className="j-str">"{page_content.slice(0, 70).replace(/\n/g, " ")}…"</span>,{"\n"}
        {"    "}<span className="j-key">"metadata"</span>: {"{\n"}
        {"      "}<span className="j-key">"source"</span>: <span className="j-str">"{metadata.source}"</span>,{"\n"}
        {"      "}<span className="j-key">"page"</span>: <span className="j-num">{metadata.page}</span>,{"\n"}
        {"      "}<span className="j-key">"total_pages"</span>: <span className="j-num">{metadata.total_pages}</span>{"\n"}
        {"    }\n  }\n}"}
      </pre>

      <div className="point-legend">
        <div className="legend-item">
          <span className="legend-tag">id</span>
          <p>A unique key for this chunk.</p>
        </div>
        <div className="legend-item">
          <span className="legend-tag">vector</span>
          <p>The chunk's meaning as {dimensions.toLocaleString()} numbers. This is what gets searched.</p>
          <VectorHeatmap vector={point.vector} />
          <p className="muted tiny">All {dimensions.toLocaleString()} values · purple = positive, teal = negative</p>
        </div>
        <div className="legend-item">
          <span className="legend-tag">payload</span>
          <p>The original text and metadata. This is what gets sent to the LLM and shown as sources.</p>
        </div>
      </div>
    </div>
  );
}

function ChunkMap({ points, item }) {
  const [hovered, setHovered] = useState(null);
  const width = 640;
  const height = 420;
  const pad = 24;

  const query = item.query_point;
  const xs = [...points.map((p) => p.x), query.x];
  const ys = [...points.map((p) => p.y), query.y];
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const sx = (x) => pad + ((x - minX) / (maxX - minX)) * (width - pad * 2);
  const sy = (y) => height - pad - ((y - minY) / (maxY - minY)) * (height - pad * 2);

  const topIds = item.with_rag.chunks.map((c) => c.id);
  const topPoints = topIds.map((id) => points.find((p) => p.id === id)).filter(Boolean);

  return (
    <div className="map-wrap">
      <svg viewBox={`0 0 ${width} ${height}`} className="map" role="img" aria-label="2D map of stored chunks">
        {topPoints.map((p) => (
          <line key={p.id} x1={sx(query.x)} y1={sy(query.y)} x2={sx(p.x)} y2={sy(p.y)} className="map-line" />
        ))}
        {points.map((p) => {
          const isTop = topIds.includes(p.id);
          return (
            <circle
              key={p.id}
              cx={sx(p.x)}
              cy={sy(p.y)}
              r={isTop ? 7 : 4.5}
              className={`dot ${p.source.startsWith("Meta") ? "meta" : "insta"} ${isTop ? "top" : ""} ${hovered?.id === p.id ? "hover" : ""}`}
              onMouseEnter={() => setHovered(p)}
              onClick={() => setHovered(p)}
            />
          );
        })}
        <g transform={`translate(${sx(query.x)} ${sy(query.y)})`}>
          <rect x="-7" y="-7" width="14" height="14" transform="rotate(45)" className="query-dot" />
          <text y="-14" textAnchor="middle" className="query-label">your question</text>
        </g>
      </svg>

      <div className="map-side">
        <div className="map-legend">
          <span><i className="dot-key meta" /> Meta Privacy Policy</span>
          <span><i className="dot-key insta" /> Instagram Terms of Use</span>
          <span><i className="dot-key query" /> Question</span>
          <span><i className="line-key" /> Top 4 retrieved</span>
        </div>
        <div className="hover-card">
          {hovered ? (
            <>
              <div className="chunk-source">{hovered.source} · p.{hovered.page}</div>
              <p>{hovered.preview}…</p>
            </>
          ) : (
            <p className="muted">Hover or tap a dot to read its chunk.</p>
          )}
        </div>
        <p className="muted tiny">
          This is a 2D projection (PCA) of {points.length} vectors with 3,072 dimensions each, so
          distances here are approximate. The real search uses all 3,072 numbers.
        </p>
      </div>
    </div>
  );
}

export default function VectorDb({ data, selected, onSelect }) {
  return (
    <section id="vectordb" className="section">
      <SectionHeader
        num="04"
        label="Inside the vector database"
        title="How Qdrant stores our documents"
        text={`Every chunk becomes one "point" in the Qdrant collection "${data.collection}". Here is a real point, followed by a map of all ${data.pipeline.chunks}.`}
      />

      <h3 className="sub-title">One stored point</h3>
      <PointCard point={data.sample_point} dimensions={data.dimensions} />

      <h3 className="sub-title">All {data.pipeline.chunks} chunks, mapped by meaning</h3>
      <p className="lead small-lead">
        Chunks about similar topics sit close together. Pick a question to see where it lands and
        which 4 chunks the retriever picks.
      </p>
      <QuestionPicker questions={data.questions} selected={selected} onSelect={onSelect} />
      <ChunkMap points={data.vector_map} item={data.questions[selected]} />
    </section>
  );
}
