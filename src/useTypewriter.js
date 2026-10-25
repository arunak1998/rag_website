import { useEffect, useState } from "react";

// Reveals `text` a few characters at a time once `active` is true (~2 seconds total).
export default function useTypewriter(text, active) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(0);
    if (!active) return;
    const step = Math.max(2, Math.ceil(text.length / 120));
    const timer = setInterval(() => {
      setCount((c) => {
        if (c + step >= text.length) clearInterval(timer);
        return Math.min(c + step, text.length);
      });
    }, 16);
    return () => clearInterval(timer);
  }, [text, active]);

  return { shown: text.slice(0, count), done: active && count >= text.length };
}
