"use client";
import { useRef, useState } from "react";
import { Asset } from "./Asset";
import { Demo } from "./Demos";
import { EXHIBITS } from "@/data/exhibits";
import { BY_ID, COLLECTIBLES } from "@/data/collectibles";
import { GALLERY } from "@/data/gallery";
import { RESUME } from "@/data/resume";
import { P } from "@/data/profile";
import { CATEGORIES, CONFIG } from "@/data/config";
type Stolen = Record<string, true>;
interface FP { stolen: Stolen; onSteal: (id: string) => void }
const Back = ({ onBack }: { onBack: () => void }) => <button onClick={onBack}>◀ BACK</button>;

function Frags({ exhibitId, stolen, onSteal }: FP & { exhibitId: string }) {
  const list = COLLECTIBLES.filter((c) => c.exhibitId === exhibitId);
  if (!list.length) return null;
  return (<><div className="px sm">COLLECTIBLE FRAGMENTS (steal what interests you):</div>
    {list.map((c) => { const s = !!stolen[c.id]; return (
      <div key={c.id} className={"frag" + (s ? " st" : "")}><div><b>{c.title}</b><small>{c.category} · {c.description}</small></div>
        <button onClick={() => onSteal(c.id)}>{s ? "RETURN" : "STEAL"}</button></div>); })}</>);
}
function Carousel() {
  const ref = useRef<HTMLDivElement>(null);
  const go = (d: number) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.8, behavior: "smooth" });
  return (<><div className="car" ref={ref}>{GALLERY.map((g) => <figure key={g.src}><Asset src={g.src} label={g.alt} square /><figcaption>{g.caption}</figcaption></figure>)}</div>
    <p><button onClick={() => go(-1)}>◀ PREV</button> <button onClick={() => go(1)}>NEXT ▶</button></p></>);
}
export function ExhibitPanel({ id, onBack, ...fp }: FP & { id: string; onBack: () => void }) {
  const e = EXHIBITS.find((x) => x.id === id); if (!e) return null;
  return (<><Back onBack={onBack} /><h2>{e.title}</h2>
    {e.image && <Asset src={e.image} label={e.title} square className="hero" />}
    {e.body && <p className="body">{e.body}</p>}
    {e.kind === "gallery" && <Carousel />}
    {e.tech && <p className="px sm">TECH: {e.tech.join(" · ")}</p>}
    {e.demo && <Demo kind={e.demo} />}
    {e.links && <p>{e.links.map((l) => <a key={l.label} href={l.url} className="lnk">{l.label}</a>)}</p>}
    <Frags exhibitId={e.id} {...fp} /></>);
}
export function Bag({ stolen, onSteal, onBack }: FP & { onBack: () => void }) {
  const ids = Object.keys(stolen).filter((i) => BY_ID[i]);
  return (<><Back onBack={onBack} /><h2>🎒 INVENTORY ({ids.length}/{COLLECTIBLES.length})</h2>
    {ids.length ? ids.map((i) => { const c = BY_ID[i]; const ex = EXHIBITS.find((x) => x.id === c.exhibitId);
      return <div className="card" key={i}><div className="px sm">{c.title}</div>{c.category}<br />{c.description}<br /><i>From: {ex?.title ?? "THE VAULT: Résumé"}</i><br />Skill: {c.skill}<br /><button onClick={() => onSteal(i)}>REMOVE</button></div>; })
      : <p>Empty. Click exhibits and steal fragments.</p>}</>);
}
export function Quick({ onBack, onResume, onLevel, onHaul }: { onBack: () => void; onResume: () => void; onLevel: (l: number) => void; onHaul: () => void }) {
  return (<><Back onBack={onBack} /><h2>RECRUITER QUICK ACCESS</h2><p>No puzzles required.</p>
    <p><button onClick={onResume}>VIEW RÉSUMÉ</button> <button onClick={() => onLevel(3)}>PROJECTS</button> <button onClick={() => onLevel(2)}>EXPERIENCE</button> <button onClick={onHaul}>SKIP TO MY HAUL</button></p></>);
}
export function ResumeFile({ heist, onClose, onBack, ...fp }: FP & { heist: boolean; onClose: () => void; onBack: () => void }) {
  return (<><Back onBack={onBack} /><h2>CLASSIFIED PERSONNEL FILE</h2>
    <Asset src="/photos/resume.jpg" label="Résumé photo" className="hero" />
    <p className="body">{RESUME.map(([h, t]) => `${h}: ${t}`).join("\n")}</p>
    <p><a className="lnk" href={P.resumePdf}>⬇ RÉSUMÉ PDF</a><a className="lnk" href={P.linkedin}>LinkedIn</a><a className="lnk" href={P.github}>GitHub</a><a className="lnk" href={`mailto:${P.email}`}>Email</a></p>
    <Frags exhibitId="resume" {...fp} />
    {heist && <p><button onClick={onClose}>CLOSE THE VAULT DOOR ▶</button></p>}</>);
}
export function Lock({ onOpen, onBack, say, snd }: { onOpen: () => void; onBack: () => void; say: (t: string) => void; snd: (f: number, d?: number) => void }) {
  const [v, setV] = useState(""); const [ph, setPh] = useState<"lock" | "shake" | "opening">("lock");
  const go = (skip?: boolean) => {
    if (!skip && v.trim() !== CONFIG.vaultCode) { setPh("shake"); say("Wrong code. The lock mocks me."); snd(150, 0.3); setTimeout(() => setPh("lock"), 450); return; }
    snd(990, 0.3); say("Click. The padlock pops open. Now the door..."); setPh("opening"); setTimeout(onOpen, 2300);
  };
  return (<>{ph !== "opening" && <Back onBack={onBack} />}<h2>THE VAULT</h2>
    {ph === "opening" ? <div style={{ textAlign: "center" }}><div className="vdoor opening"><span style={{ fontSize: 70 }}>🔓</span></div><p className="px sm">ACCESS GRANTED</p></div>
      : <div style={{ textAlign: "center" }}><div className={ph === "shake" ? "shake" : ""} style={{ fontSize: 80 }}>🔒</div>
        <p>Enter the 4-digit code. Hint: the year the museum opened (see the RESTRICTED plaque).</p>
        <input className="pin" maxLength={4} inputMode="numeric" aria-label="4-digit code" value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === "Enter" && go()} />{" "}
        <button onClick={() => go()}>UNLOCK</button> <button onClick={() => go(true)}>SKIP PUZZLE</button></div>}</>);
}
export function Haul({ stolen, onResume, onRestart }: { stolen: Stolen; onResume: () => void; onRestart: () => void }) {
  const ids = Object.keys(stolen).filter((i) => BY_ID[i]); const [c, setC] = useState(false);
  return (<><h2>HEIST COMPLETE.</h2><p className="px sm">ALL EXHIBITS SUCCESSFULLY ACQUIRED.</p><h2>YOUR HAUL</h2>
    <p>You successfully retrieved the following pieces from the museum. Based on the exhibits you selected, here&apos;s a collection of the work and experiences you found interesting.</p>
    {ids.length ? <><div className="px sm">YOUR TOP FINDS (latest picks):</div><ol>{ids.slice(-4).reverse().map((i) => <li key={i}>{BY_ID[i].title}</li>)}</ol>
      {CATEGORIES.map((cat) => { const g = ids.filter((i) => BY_ID[i].category === cat); return g.length ? <div key={cat}><div className="px sm">{cat.toUpperCase()}</div>{g.map((i) => <div key={i}>• <b>{BY_ID[i].title}</b>: {BY_ID[i].description}</div>)}</div> : null; })}</>
      : <p>Your bag is empty. Hit RESTART and steal a few things.</p>}
    <p><button onClick={() => setC(!c)}>CONTACT THE ARTIST</button> <button onClick={onResume}>VIEW FULL RÉSUMÉ</button> <button onClick={onRestart}>RESTART</button></p>
    {c && <p><a className="lnk" href={`mailto:${P.email}`}>Email</a><a className="lnk" href={P.linkedin}>LinkedIn</a><a className="lnk" href={P.github}>GitHub</a></p>}</>);
}
