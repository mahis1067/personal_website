"use client";
import { useState } from "react";
interface N { id: string; x: number; y: number; label: string; info: string }
function Diagram({ nodes, edges }: { nodes: N[]; edges: [string, string][] }) {
  const [sel, setSel] = useState(""); const n = (id: string) => nodes.find((x) => x.id === id)!;
  return (<><svg viewBox="0 0 400 200" className="dia" role="group" aria-label="interactive diagram">
    {edges.map(([a, b]) => { const on = sel === a || sel === b; return <line key={a + b} x1={n(a).x} y1={n(a).y} x2={n(b).x} y2={n(b).y} stroke={on ? "#d4a73c" : "#6a5d8a"} strokeWidth={on ? 4 : 2} />; })}
    {nodes.map((o) => (<g key={o.id} onClick={() => setSel(o.id)} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && setSel(o.id)} style={{ cursor: "pointer" }}>
      <rect x={o.x - 14} y={o.y - 14} width={28} height={28} fill={sel === o.id ? "#d4a73c" : "#1d2a4a"} stroke="#e8d9b5" strokeWidth={3} />
      <text x={o.x} y={o.y + 28} fontSize="9" textAnchor="middle" fill="#e8d9b5">{o.label}</text></g>))}
  </svg><div className="term">{sel ? n(sel).info : "Click a node."}</div></>);
}
const T = "[EDIT] Explain this node in your project.";
const graph: N[] = [{ id: "u", x: 50, y: 150, label: "Union", info: T }, { id: "o", x: 130, y: 110, label: "Osgoode", info: T }, { id: "p", x: 210, y: 70, label: "St Patrick", info: T }, { id: "q", x: 290, y: 110, label: "Queen's Park", info: T }, { id: "m", x: 350, y: 50, label: "Museum", info: T }, { id: "s", x: 210, y: 160, label: "St George", info: T }];
const gE: [string, string][] = [["u", "o"], ["o", "p"], ["p", "q"], ["q", "m"], ["o", "s"], ["s", "q"]];
const net: N[] = [{ id: "r", x: 200, y: 30, label: "Router R1", info: "Inter-VLAN routing (router-on-a-stick). [EDIT]" }, { id: "a", x: 100, y: 100, label: "Switch SW1", info: "Trunk to R1, access ports for VLAN 10. [EDIT]" }, { id: "b", x: 300, y: 100, label: "Switch SW2", info: "Access ports for VLAN 20. [EDIT]" }, { id: "pa", x: 60, y: 170, label: "PC-A", info: "VLAN 10, 192.168.10.0/24" }, { id: "pb", x: 340, y: 170, label: "PC-B", info: "VLAN 20, 192.168.20.0/24" }];
const nE: [string, string][] = [["r", "a"], ["r", "b"], ["a", "pa"], ["b", "pb"]];
function Splitter() {
  const [a, setA] = useState("90"); const [k, setK] = useState("3");
  return (<><p>Total $ <input value={a} onChange={(e) => setA(e.target.value)} className="sm-in" aria-label="total" /> Friends <input value={k} onChange={(e) => setK(e.target.value)} className="sm-in" aria-label="friends" /></p>
    <div className="term">Each friend owes ${(+a / Math.max(1, +k || 1)).toFixed(2)}</div></>);
}
export function Demo({ kind }: { kind: "split" | "graph" | "network" }) {
  return kind === "split" ? <Splitter /> : kind === "graph" ? <Diagram nodes={graph} edges={gE} /> : <Diagram nodes={net} edges={nE} />;
}
