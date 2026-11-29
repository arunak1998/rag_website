import { Fragment } from "react";

function scrollToSection(id) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

// Sticky bar: the 4 suspects in pipeline order, plus overall progress.
export default function LineupBar({ suspects, activeId, clearedIds, done, total }) {
  const percent = Math.round((done / total) * 100);

  return (
    <div className="lineup">
      <nav className="lineup-chips" aria-label="Suspects">
        {suspects.map((s, i) => (
          <Fragment key={s.id}>
            {i > 0 && <span className="lineup-arrow" aria-hidden="true">→</span>}
            <button
              className={`lineup-chip ${activeId === s.id ? "active" : ""} ${clearedIds.has(s.id) ? "cleared" : ""}`}
              aria-current={activeId === s.id ? "true" : undefined}
              onClick={() => scrollToSection(s.id)}
            >
              {s.chip}
            </button>
          </Fragment>
        ))}
      </nav>

      <div className="progress">
        <div
          className="progress-track"
          role="progressbar"
          aria-label="Checks done"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={done}
        >
          <div className={`progress-fill ${done === total ? "complete" : ""}`} style={{ width: `${percent}%` }} />
        </div>
        <span className="progress-text">
          {done} / {total} checks done{done === total && " · Case closed"}
        </span>
      </div>
    </div>
  );
}
