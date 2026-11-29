import {
  AUTHOR,
  GOLDEN,
  HERO,
  INSTAGRAM_URL,
  INTERVIEW_ANSWER,
  PAGE_TITLE,
  SUSPECTS,
  checkId,
  toItem,
} from "./content";

function checklistLines(sectionId, items, checked) {
  return items.map((raw, i) => {
    const { term, text, verdict } = toItem(raw);
    const box = checked[checkId(sectionId, i)] ? "[x]" : "[ ]";
    return `- ${box} ${term ? `**${term}**: ` : ""}${text}${verdict ? ` → ${verdict.label}` : ""}`;
  });
}

// The whole checklist as plain-text Markdown, with the reader's current ticks.
export function buildMarkdown(checked, pageUrl) {
  const lines = [`# ${PAGE_TITLE}`, "", `**${HERO.title}**`, HERO.intro, ""];

  for (const s of SUSPECTS) {
    lines.push(`## Suspect ${s.number}: ${s.name} (${s.flow})`, "");
    lines.push(`**What happens:** ${s.what}`, "");
    lines.push(`**${s.checksTitle}:**`, ...checklistLines(s.id, s.checks, checked), "");
    lines.push(`**Symptom when guilty:** ${s.symptom}`, "");
    if (s.fixes) lines.push(`**Fixes:** ${s.fixes.join("; ")}`, "");
    lines.push(`**Tools:** ${s.tools.join(", ")}${s.toolsNote ? ` (${s.toolsNote})` : ""}`, "");
  }

  lines.push(`## ${GOLDEN.title}`, "", `_${GOLDEN.subtitle}_`, "");
  lines.push(...checklistLines(GOLDEN.id, GOLDEN.steps, checked), "");

  lines.push("## Interview answer", "", `> ${INTERVIEW_ANSWER}`, "");
  lines.push("---", `Made by ${AUTHOR} · ${INSTAGRAM_URL}`);
  if (pageUrl) lines.push(pageUrl);

  return lines.join("\n");
}
