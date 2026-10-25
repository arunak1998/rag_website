import { SectionHeader } from "./Common";

export default function Recap({ data }) {
  const avg = (key) =>
    Math.round(data.questions.reduce((sum, q) => sum + q[key].tokens, 0) / data.questions.length);

  const rows = [
    ["Knows your documents", "No", "Yes"],
    ["Up to date with the July 2026 policy", "No, guessed 2023", "Yes"],
    ["Shows its sources", "No", "Yes, with page numbers"],
    ['Says "I don\'t know" when it should', "No", "Yes"],
    ["Tokens sent per question", `~${avg("without_rag")}`, `~${avg("with_rag")}`],
    ["Setup needed", "None", "Loader, chunks, vector DB"],
  ];

  return (
    <section id="recap" className="section">
      <SectionHeader num="05" label="The takeaway" title="Without RAG vs With RAG" />

      <div className="table-wrap">
        <table className="recap-table">
          <thead>
            <tr>
              <th />
              <th className="text-red">Without RAG</th>
              <th className="text-green">With RAG</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, without, withRag]) => (
              <tr key={label}>
                <td>{label}</td>
                <td>{without}</td>
                <td>{withRag}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <blockquote className="closing">
        RAG doesn't make the model smarter. It gives the model the right page to read before it answers.
      </blockquote>
    </section>
  );
}
