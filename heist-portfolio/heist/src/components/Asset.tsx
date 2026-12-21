"use client";
import { useState } from "react";
interface Props { src: string; label: string; emoji?: string; square?: boolean; bare?: boolean; pixel?: boolean; size?: number; className?: string }
// Shows /public/<src>; if the file is missing, shows a labelled placeholder instead.
export function Asset({ src, label, emoji = "🖼️", square, bare, pixel, size, className = "" }: Props) {
  const [bad, setBad] = useState(false);
  if (bad) return bare
    ? <span style={{ fontSize: size, lineHeight: 1 }} aria-hidden>{emoji}</span>
    : <div className={"ph " + (square ? "sq " : "") + className} role="img" aria-label={label}><span>{emoji}</span><small>PLACEHOLDER<br />{src}</small></div>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={bare ? "" : label} width={bare ? size : undefined} onError={() => setBad(true)} className={(square ? "sq " : "") + className} style={pixel ? { imageRendering: "pixelated" } : undefined} />;
}
