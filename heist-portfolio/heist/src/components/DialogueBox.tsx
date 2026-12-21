"use client";
import { useEffect, useState } from "react";
export function DialogueBox({ msg }: { msg: { t: string; n: number } }) {
  const [s, setS] = useState("");
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) { setS(msg.t); return; }
    let i = 0; setS("");
    const t = setInterval(() => { setS(msg.t.slice(0, ++i)); if (i >= msg.t.length) clearInterval(t); }, 22);
    return () => clearInterval(t);
  }, [msg]);
  return <div className="dlg" aria-live="polite" onClick={() => setS(msg.t)}>{s}<span className="blink">▼</span></div>;
}
