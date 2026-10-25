// Renders the model's answer: paragraphs, "*" / "-" bullet lines, "###" headings and **bold**.

function renderInline(text) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : part
  );
}

export default function Answer({ text }) {
  const blocks = [];
  let bullets = [];

  const flushBullets = () => {
    if (bullets.length) blocks.push(<ul key={blocks.length}>{bullets}</ul>);
    bullets = [];
  };

  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    const bullet = trimmed.match(/^[*-]\s+(.*)/);
    if (bullet) {
      bullets.push(<li key={bullets.length}>{renderInline(bullet[1])}</li>);
      continue;
    }
    flushBullets();
    if (!trimmed) continue;
    if (trimmed.startsWith("#")) {
      blocks.push(<h4 key={blocks.length}>{renderInline(trimmed.replace(/^#+\s*/, ""))}</h4>);
    } else {
      blocks.push(<p key={blocks.length}>{renderInline(trimmed)}</p>);
    }
  }
  flushBullets();

  return <div className="answer-text">{blocks}</div>;
}
