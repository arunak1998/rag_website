// Hand-written verdicts for the recorded answers in demo.json (same order as the questions).
// Update these if you re-record with export_demo_data.py.
const VERDICTS = [
  {
    without: {
      tone: "wrong",
      label: "Wrong date",
      note: "The model guessed July 26, 2023 from its training data. The current document says July 23, 2026.",
    },
    with: { tone: "right", label: "Correct · page 1", note: "Read straight from the first page of the policy." },
  },
  {
    without: {
      tone: "wrong",
      label: "Made up",
      note: "It described a content-licence section. In the real document, section 4.2 is \"How You Can't Use Instagram\".",
    },
    with: { tone: "right", label: "Correct · page 3", note: "Lists the actual rules from section 4.2." },
  },
  {
    without: {
      tone: "partial",
      label: "Right, but no source",
      note: "The model happens to know this one, but there is no way to check where it came from.",
    },
    with: { tone: "right", label: "Correct + source", note: "Same fact, quoted from the Terms of Use, page 3." },
  },
  {
    without: {
      tone: "partial",
      label: "Generic essay",
      note: "A long general answer from memory, not the wording of the current policy.",
    },
    with: { tone: "right", label: "Policy wording", note: "Short and faithful to what the policy actually says." },
  },
  {
    without: {
      tone: "partial",
      label: "Off-topic answer",
      note: "A true fact, but it isn't in our documents. A policy assistant shouldn't answer from outside them.",
    },
    with: {
      tone: "right",
      label: "Stays in scope",
      note: "The best match scored only 0.50 (real questions score ~0.75), so the model said it doesn't know.",
    },
  },
];

export default VERDICTS;
