import { useEffect, useState } from "react";

// Clipboard API first; falls back to execCommand for in-app browsers (e.g. Instagram) that block it.
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

// `getText` is called on click, so the copied text is always current.
export default function CopyButton({ getText, label, className = "" }) {
  const [status, setStatus] = useState(null);

  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(null), 2000);
    return () => clearTimeout(timer);
  }, [status]);

  const handleClick = async () => setStatus((await copyText(getText())) ? "copied" : "failed");

  return (
    <button className={`btn ${className} ${status ?? ""}`} onClick={handleClick}>
      {status === "copied" ? "Copied ✓" : status === "failed" ? "Couldn't copy" : label}
    </button>
  );
}
