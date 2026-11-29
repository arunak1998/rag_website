import { useEffect, useState } from "react";
import data from "./data/demo.json";
import Hero from "./components/Hero";
import WhatIsRag from "./components/WhatIsRag";
import Demo from "./components/Demo";
import Pipeline from "./components/Pipeline";
import VectorDb from "./components/VectorDb";
import Recap from "./components/Recap";
import Evaluation from "./components/evaluation/Evaluation";
import Questions from "./components/Questions";
import { REPO_URL } from "./components/Common";

const NAV_LINKS = [
  ["#idea", "What is RAG"],
  ["#demo", "Demo"],
  ["#pipeline", "Pipeline"],
  ["#vectordb", "Vector DB"],
  ["#recap", "Takeaway"],
  ["#qa", "Q&A"],
];

export default function App() {
  // The selected question is shared by the demo, pipeline and vector map.
  const [selected, setSelected] = useState(0);

  // Links like /#evaluation (and /eval, which redirects there) open at that section.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const scrollToSection = () => document.getElementById(id)?.scrollIntoView();
    scrollToSection();
    document.fonts?.ready.then(scrollToSection); // web fonts change the height of everything above
  }, []);

  return (
    <>
      <nav className="nav">
        <a href="#top" className="brand">RAG<span>.explained</span></a>
        <div className="nav-links">
          {NAV_LINKS.map(([href, label]) => (
            <a key={href} href={href}>{label}</a>
          ))}
        </div>
        {/* Always visible, also on phones where the section links are hidden */}
        <div className="nav-actions">
          <a className="btn small-btn eval-tab" href="#evaluation">Evaluation</a>
          <a className="btn small-btn" href={REPO_URL} target="_blank" rel="noreferrer">
            <span><span className="hide-mobile">View code on </span>GitHub ↗</span>
          </a>
        </div>
      </nav>

      <main id="top">
        <Hero data={data} />
        <WhatIsRag />
        <Demo data={data} selected={selected} onSelect={setSelected} />
        <Pipeline data={data} selected={selected} onSelect={setSelected} />
        <VectorDb data={data} selected={selected} onSelect={setSelected} />
        <Recap data={data} />
        <Evaluation />
        <Questions />
      </main>

      <footer className="footer">
        Built with LangChain · Qdrant · {data.chat_model} · {data.embedding_model}.
        Answers recorded on {data.captured_on} and replayed here.
        <div className="footer-credit">Built by Arunkumar Ravichandran</div>
        <a className="footer-link" href={REPO_URL} target="_blank" rel="noreferrer">
          github.com/arunak1998/Rag_V1
        </a>
      </footer>
    </>
  );
}
