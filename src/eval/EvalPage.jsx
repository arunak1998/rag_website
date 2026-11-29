import { useEffect, useState } from "react";
import LineupBar from "./LineupBar";
import SuspectCard from "./SuspectCard";
import Checklist from "./Checklist";
import CopyButton from "./CopyButton";
import { buildMarkdown } from "./markdown";
import {
  ALL_CHECK_IDS,
  AUTHOR,
  GOLDEN,
  HERO,
  INSTAGRAM_URL,
  INTERVIEW_ANSWER,
  SUSPECTS,
  checkId,
} from "./content";

const STORAGE_KEY = "rag-eval-checklist-v1";
// Sections watched for the lineup highlight. "top" and the evidence section clear it.
const WATCHED_IDS = ["top", ...SUSPECTS.map((s) => s.id), GOLDEN.id];

function loadChecked() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved && typeof saved === "object" ? saved : {};
  } catch {
    return {};
  }
}

// Ticked checklist items, remembered in localStorage on this device.
function useChecked() {
  const [checked, setChecked] = useState(loadChecked);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checked));
    } catch {
      // Storage blocked (private mode, in-app browser): ticks just won't persist.
    }
  }, [checked]);

  const toggle = (id) => setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  const clear = () => setChecked({});
  return { checked, toggle, clear };
}

// The id of the section currently crossing the middle of the screen.
function useActiveSection(ids) {
  const [activeId, setActiveId] = useState(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActiveId(entry.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids]);

  return activeId;
}

export default function EvalPage() {
  const { checked, toggle, clear } = useChecked();
  const activeId = useActiveSection(WATCHED_IDS);

  const done = ALL_CHECK_IDS.filter((id) => checked[id]).length;
  const clearedIds = new Set(
    SUSPECTS.filter((s) => s.checks.every((_, i) => checked[checkId(s.id, i)])).map((s) => s.id)
  );
  const getMarkdown = () => buildMarkdown(checked, window.location.href);

  return (
    <>
      <LineupBar
        suspects={SUSPECTS}
        activeId={activeId}
        clearedIds={clearedIds}
        done={done}
        total={ALL_CHECK_IDS.length}
      />

      <main className="page">
        <header id="top" className="hero">
          <div className="tape" aria-hidden="true">
            <span>Crime scene · Do not skip steps · Crime scene · Do not skip steps</span>
          </div>
          <span className="eyebrow">Case file · RAG evaluation</span>
          <h1>{HERO.title}</h1>
          <p className="intro">{HERO.intro}</p>
          <p className="how-to">
            Work through the 4 suspects in order and tick each check as you clear it. Your ticks are
            saved on this device.
          </p>
          <CopyButton getText={getMarkdown} label="Copy checklist" className="primary" />
        </header>

        {SUSPECTS.map((suspect) => (
          <div key={suspect.id} className="suspect-wrap">
            <div className="string" aria-hidden="true" />
            <SuspectCard suspect={suspect} checked={checked} onToggle={toggle} />
          </div>
        ))}

        <section id={GOLDEN.id} className="card evidence">
          <span className="suspect-no">Final evidence</span>
          <h2>The golden test set</h2>
          <p className="subtitle">{GOLDEN.subtitle}</p>

          <div className="sample">
            <span className="label">One row looks like this</span>
            <dl>
              <dt>Question</dt>
              <dd>{GOLDEN.sampleRow.question}</dd>
              <dt>Correct chunk ID</dt>
              <dd className="mono">{GOLDEN.sampleRow.chunkId}</dd>
              <dt>Reference answer</dt>
              <dd>{GOLDEN.sampleRow.answer}</dd>
            </dl>
          </div>

          <h3 className="label">Investigation steps</h3>
          <Checklist sectionId={GOLDEN.id} items={GOLDEN.steps} checked={checked} onToggle={toggle} />
        </section>

        <section className="card interview">
          <span className="suspect-no">Interview answer</span>
          <h2>Say it like this</h2>
          <blockquote>{INTERVIEW_ANSWER}</blockquote>
          <CopyButton getText={() => INTERVIEW_ANSWER} label="Copy answer" />
        </section>

        <section className="take-away">
          <CopyButton getText={getMarkdown} label="Copy full checklist" className="primary" />
          <button className="link-btn" onClick={clear} disabled={done === 0}>
            Clear all ticks
          </button>
        </section>
      </main>

      <footer className="footer">
        <p>
          Made by <strong>{AUTHOR}</strong>
        </p>
        <a className="btn follow" href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
          Follow on Instagram
        </a>
        <a className="home-link" href="/">← RAG, explained: see the full RAG demo</a>
      </footer>
    </>
  );
}
