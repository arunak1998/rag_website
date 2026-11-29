import { useEffect, useState } from "react";
import data from "./data/demo.json";
import HomePage from "./pages/HomePage";
import EvaluationPage from "./pages/EvaluationPage";
import { REPO_URL } from "./components/Common";

const PAGES = {
  "/": {
    title: "RAG, Explained",
    tab: "RAG Explained",
    links: [
      ["#idea", "What is RAG"],
      ["#demo", "Demo"],
      ["#pipeline", "Pipeline"],
      ["#vectordb", "Vector DB"],
      ["#recap", "Takeaway"],
      ["#qa", "Q&A"],
    ],
  },
  "/eval": {
    title: "RAG Evaluation — Step by Step",
    tab: "Evaluation",
    links: [
      ["#golden", "Golden set"],
      ["#extraction", "Extraction"],
      ["#chunking", "Chunking"],
      ["#retrieval", "Retrieval"],
      ["#generation", "Generation"],
      ["#culprit", "Culprit"],
      ["#interview", "Interview"],
    ],
  },
};

const pageFor = (pathname) => (pathname.replace(/\/+$/, "") === "/eval" ? "/eval" : "/");

// Which page is showing. Tabs switch pages without a reload; back/forward still work.
function usePage() {
  const [page, setPage] = useState(() => pageFor(window.location.pathname));

  useEffect(() => {
    const onPopState = () => setPage(pageFor(window.location.pathname));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const goTo = (path) => {
    if (path === page) return;
    window.history.pushState(null, "", path);
    setPage(path);
  };
  return [page, goTo];
}

function NavTab({ path, page, goTo }) {
  const onClick = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return; // let "open in new tab" work
    event.preventDefault();
    goTo(path);
  };
  return (
    <a href={path} className={`nav-tab ${page === path ? "active" : ""}`} onClick={onClick} aria-current={page === path ? "page" : undefined}>
      {PAGES[path].tab}
    </a>
  );
}

export default function App() {
  const [page, goTo] = usePage();

  // New page: set the title, then open at the #section in the URL, or at the top.
  useEffect(() => {
    document.title = PAGES[page].title;
    const id = window.location.hash.slice(1);
    if (!id) {
      window.scrollTo({ top: 0, behavior: "instant" }); // a new page starts at the top, no smooth scroll
      return;
    }
    const scrollToSection = () => document.getElementById(id)?.scrollIntoView();
    scrollToSection();
    document.fonts?.ready.then(scrollToSection); // web fonts change the height of everything above
  }, [page]);

  return (
    <>
      <nav className="nav">
        <a href="/" className="brand" onClick={(e) => { e.preventDefault(); goTo("/"); window.scrollTo({ top: 0 }); }}>
          RAG<span>.explained</span>
        </a>
        <div className="nav-tabs">
          <NavTab path="/" page={page} goTo={goTo} />
          <NavTab path="/eval" page={page} goTo={goTo} />
        </div>
        <div className="nav-links">
          {PAGES[page].links.map(([href, label]) => (
            <a key={href} href={href}>{label}</a>
          ))}
        </div>
        <a className="btn small-btn nav-github" href={REPO_URL} target="_blank" rel="noreferrer">
          <span><span className="hide-mobile">View code on </span>GitHub ↗</span>
        </a>
      </nav>

      {page === "/eval" ? <EvaluationPage /> : <HomePage />}

      <footer className="footer">
        Built with LangChain · Qdrant · {data.chat_model} · {data.embedding_model}.
        <div className="footer-credit">Built by Arunkumar Ravichandran</div>
        <a className="footer-link" href={REPO_URL} target="_blank" rel="noreferrer">
          github.com/arunak1998/Rag_V1
        </a>
        <a className="footer-follow" href="https://instagram.com/arunkumarravichandran_ak" target="_blank" rel="noopener noreferrer">
          Follow on Instagram
        </a>
      </footer>
    </>
  );
}
