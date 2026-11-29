import { checkId, toItem } from "./content";

export default function Checklist({ sectionId, items, checked, onToggle }) {
  return (
    <ul className="checklist">
      {items.map((raw, i) => {
        const id = checkId(sectionId, i);
        const { term, text, verdict } = toItem(raw);
        return (
          <li key={id}>
            <label className={`check ${checked[id] ? "done" : ""}`}>
              <input type="checkbox" checked={Boolean(checked[id])} onChange={() => onToggle(id)} />
              <span className="check-body">
                <span className="check-text">
                  {term && <strong>{term}: </strong>}
                  {text}
                </span>
                {verdict && <span className={`verdict ${verdict.tone}`}>→ {verdict.label}</span>}
              </span>
            </label>
          </li>
        );
      })}
    </ul>
  );
}
