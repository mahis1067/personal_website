"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { CONFIG } from "@/data/config";
export function Intro({ onDone, snd }: { onDone: () => void; snd: (f: number, d?: number) => void }) {
  const [n, setN] = useState(0); const [open, setOpen] = useState(false); const done = useRef(false); const pw = CONFIG.introPassword;
  const enter = useCallback(() => { if (done.current) return; done.current = true; setOpen(true); setTimeout(onDone, 1400); }, [onDone]);
  useEffect(() => {
    if (open) return;
    if (n < pw.length) { const t = setTimeout(() => { snd(300 + n * 40, 0.06); setN(n + 1); }, 260); return () => clearTimeout(t); }
    snd(990, 0.3); const t = setTimeout(enter, 700); return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, open]);
  return (<div className={"intro" + (open ? " open" : "")}><div className="door dl" /><div className="door dr" />
    <div className="pad px"><div>MUSEUM ENTRANCE</div><div className="pw">{"*".repeat(n)}</div><div>{n >= pw.length ? "ACCESS GRANTED" : "ENTER PASSWORD"}</div><button onClick={enter}>SKIP</button></div></div>);
}
