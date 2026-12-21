"use client";
import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useGameStore } from "@/store/useGameStore";
import { EXHIBITS } from "@/data/exhibits";
import { CONFIG, DEC, EMOJI } from "@/data/config";
import { BY_ID, COLLECTIBLES } from "@/data/collectibles";
import { beep } from "@/lib/audio";
import { Asset } from "./Asset";
import { DialogueBox } from "./DialogueBox";
import { Intro } from "./Intro";
import { Bag, ExhibitPanel, Haul, Lock, Quick, ResumeFile } from "./Panels";
import type { Exhibit } from "@/types";
type PanelState = { type: "exhibit"; id: string } | { type: "bag" } | { type: "quick" } | { type: "resume" } | { type: "lock" } | { type: "haul" } | null;
const LINES = ["Perfect. This one's coming with me.", "Now THIS is worth taking.", "Definitely worth adding to the haul."];
const lines = (s: string) => s.split("\n").map((l, i) => <span key={i}>{l}<br /></span>);

export default function Game() {
  const st = useGameStore();
  const [ready, setReady] = useState(false); const [phase, setPhase] = useState<"intro" | "play">("intro");
  const [panel, setPanel] = useState<PanelState>(null); const [msg, setMsg] = useState({ t: "Let's see if I can guess the password...", n: 0 });
  const [toast, setToast] = useState(""); const [walking, setWalking] = useState(false); const [ending, setEnding] = useState(false); const [run, setRun] = useState(0);
  const say = useCallback((t: string) => setMsg((m) => ({ t, n: m.n + 1 })), []);
  const snd = (f: number, d = 0.1) => beep(st.sound, f, d);
  const flash = (t: string) => { setToast(t); setTimeout(() => setToast(""), 1500); };
  useEffect(() => { useGameStore.persist.rehydrate(); setReady(true); }, []);
  // First-person walking: camera bob + footsteps on entering a level (no character is ever drawn)
  useEffect(() => {
    if (!ready || phase !== "play") return;
    setWalking(true); say(CONFIG.enter[st.level]); flash(CONFIG.levelNames[st.level]);
    let n = 0; const t = setInterval(() => { beep(useGameStore.getState().sound, n++ % 2 ? 120 : 150, 0.05); if (n > 8) clearInterval(t); }, 230);
    const o = setTimeout(() => setWalking(false), 2000);
    return () => { clearInterval(t); clearTimeout(o); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [st.level, phase, run, ready]);
  const nav = useCallback((l: number) => { if (ending) return; if (useGameStore.getState().finished) useGameStore.getState().unfinish(); setPanel(null); useGameStore.getState().setLevel(l); }, [ending]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (phase !== "play" || (e.target as HTMLElement).tagName === "INPUT") return; if (e.key === "Escape") setPanel(null); if ("1234".includes(e.key) && e.key) nav(+e.key); };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  }, [phase, nav]);
  if (!ready) return null;

  const steal = (id: string) => {
    const had = !!st.stolen[id]; st.toggle(id);
    if (had) say("Fine, I'll put it back. For now."); else { flash("ITEM STOLEN"); say(LINES[Object.keys(st.stolen).length % 3]); snd(880, 0.2); }
  };
  const open = (e: Exhibit) => { st.see(e.id); say(e.thought); snd(440); setPanel(e.kind === "vault" ? { type: st.vaultOpen ? "resume" : "lock" } : { type: "exhibit", id: e.id }); };
  const closeVault = () => {
    setPanel(null); setEnding(true); say("Let's get out of here!"); let n = 0;
    const t = setInterval(() => { snd(n++ % 2 ? 700 : 500, 0.25); if (n > 14) clearInterval(t); }, 300);
    setTimeout(() => { setEnding(false); st.finish(); }, CONFIG.sirenMs);
  };
  const restart = () => { st.reset(); setPanel(null); setEnding(false); setRun((r) => r + 1); setPhase("intro"); setMsg((m) => ({ t: "Let's see if I can guess the password...", n: m.n + 1 })); };
  const active: PanelState = panel ?? (st.finished && !ending ? { type: "haul" } : null);
  const back = () => setPanel(null);
  const fp = { stolen: st.stolen, onSteal: steal };
  const inner = (e: Exhibit) => e.kind === "statue" ? <><Asset src={`/sprites/${e.sprite}.png`} label={e.title} emoji="🗿" pixel /><span className="pd">{lines(e.label)}</span></>
    : e.kind === "project" ? <><Asset src={e.image!} label={e.title} className="fill" /><span className="pd">{e.label}</span></> : lines(e.label);
  const total = COLLECTIBLES.length;

  return (<div id="app">
    <header className="hud">
      {[1, 2, 3, 4].map((l) => <button key={l} className={st.level === l ? "on" : ""} onClick={() => nav(l)}>L{l}</button>)}
      <button onClick={() => setPanel({ type: "bag" })}>🎒 BAG</button><button onClick={() => setPanel({ type: "quick" })}>QUICK ACCESS</button>
      <button onClick={() => { st.toggleSound(); beep(!st.sound, 660); }}>SOUND: {st.sound ? "ON" : "OFF"}</button>
      <span className="px count">STOLEN ITEMS: {String(Object.keys(st.stolen).filter((i) => BY_ID[i]).length).padStart(2, "0")} / {total}</span>
    </header>
    <div className={"stage" + (walking ? " walk" : "") + (ending ? " alarm" : "")}>
      <div className={"scene l" + st.level}>
        {ending ? <div className="px breach">🚨 UNAUTHORIZED ACCESS DETECTED 🚨<br /><br />MUSEUM SECURITY BREACHED.<br /><br />&quot;LET&apos;S GET OUT OF HERE!&quot;</div> : <>
          <div className="pil" style={{ left: 0 }} /><div className="pil" style={{ right: 0 }} /><div className="rug" />
          {DEC[st.level].map(([s, l, t, z], i) => <span key={i} className="dec" style={{ left: l + "%", top: t + "%" }}><Asset src={`/sprites/${s}.png`} label={s} emoji={EMOJI[s]} bare pixel size={z} /></span>)}
          {EXHIBITS.filter((e) => e.level === st.level).map((e) => (
            <button key={e.id} className={"hs " + e.kind + (st.seen[e.id] ? " done" : "")} style={e.pos} onClick={() => open(e)} aria-label={e.label.replace("\n", " ")}>{inner(e)}</button>))}</>}
      </div>
      <div className="red" />
      {toast && <div className="toast">{toast}</div>}
      {phase === "play" && st.level < 4 && <button className="next" onClick={() => nav(st.level + 1)}>NEXT LEVEL ▶</button>}
      {phase === "intro" && <Intro snd={snd} onDone={() => setPhase("play")} />}
      {active && phase === "play" && <motion.div className="panel" key={active.type + ("id" in active ? active.id : "")} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.25, ease: "easeOut" }}>
        {active.type === "exhibit" && <ExhibitPanel id={active.id} onBack={back} {...fp} />}
        {active.type === "bag" && <Bag onBack={back} {...fp} />}
        {active.type === "quick" && <Quick onBack={back} onResume={() => setPanel({ type: "resume" })} onLevel={nav} onHaul={() => { setPanel(null); st.finish(); }} />}
        {active.type === "resume" && <ResumeFile onBack={back} heist={st.vaultOpen && !st.finished} onClose={closeVault} {...fp} />}
        {active.type === "lock" && <Lock onBack={back} say={say} snd={snd} onOpen={() => { st.openVault(); say("This must be where they keep the most valuable information."); setPanel({ type: "resume" }); }} />}
        {active.type === "haul" && <Haul stolen={st.stolen} onResume={() => setPanel({ type: "resume" })} onRestart={restart} />}
      </motion.div>}
    </div>
    <DialogueBox msg={msg} />
  </div>);
}
