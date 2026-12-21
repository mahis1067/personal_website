let ac: AudioContext | undefined;
export function beep(on: boolean, f: number, d = 0.1) {
  if (!on) return;
  try { ac = ac || new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(); o.type = "square"; o.frequency.value = f; g.gain.value = 0.05; o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + d); } catch { /* audio unavailable */ }
}
