import Checklist from "./Checklist";
import { checkId } from "./content";

export default function SuspectCard({ suspect, checked, onToggle }) {
  const total = suspect.checks.length;
  const done = suspect.checks.filter((_, i) => checked[checkId(suspect.id, i)]).length;
  const cleared = done === total;

  return (
    <section id={suspect.id} className={`card suspect ${cleared ? "is-cleared" : ""}`}>
      <header className="suspect-head">
        <div>
          <span className="suspect-no">Suspect #{suspect.number}</span>
          <h2>{suspect.name}</h2>
          <span className="flow">{suspect.flow}</span>
        </div>
        <span className={`stamp ${cleared ? "cleared" : ""}`}>{cleared ? "Cleared" : `${done}/${total}`}</span>
      </header>

      <p className="what">
        <span className="label">What happens</span>
        {suspect.what}
      </p>

      <h3 className="label">{suspect.checksTitle}</h3>
      <Checklist sectionId={suspect.id} items={suspect.checks} checked={checked} onToggle={onToggle} />

      <div className="guilty">
        <span className="label">Symptom when guilty</span>
        <p>{suspect.symptom}</p>
      </div>

      {suspect.fixes && (
        <div className="block">
          <h3 className="label">Fixes</h3>
          <ul className="fixes">
            {suspect.fixes.map((fix) => (
              <li key={fix}>{fix}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="block">
        <h3 className="label">
          Tools{suspect.toolsNote && <span className="label-note"> · {suspect.toolsNote}</span>}
        </h3>
        <div className="tags">
          {suspect.tools.map((tool) => (
            <span className="tag" key={tool}>{tool}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
