import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
interface S {
  level: number; seen: Record<string, true>; stolen: Record<string, true>; vaultOpen: boolean; finished: boolean; sound: boolean;
  setLevel: (n: number) => void; see: (id: string) => void; toggle: (id: string) => void; openVault: () => void; finish: () => void; unfinish: () => void; toggleSound: () => void; reset: () => void;
}
const safe = () => { try { return localStorage; } catch { return { getItem: () => null, setItem: () => {}, removeItem: () => {} } as unknown as Storage; } };
export const useGameStore = create<S>()(persist((set) => ({
  level: 1, seen: {}, stolen: {}, vaultOpen: false, finished: false, sound: false,
  setLevel: (level) => set({ level }),
  see: (id) => set((s) => ({ seen: { ...s.seen, [id]: true } })),
  toggle: (id) => set((s) => { const st = { ...s.stolen }; if (st[id]) delete st[id]; else st[id] = true; return { stolen: st }; }),
  openVault: () => set({ vaultOpen: true }), finish: () => set({ finished: true }), unfinish: () => set({ finished: false }),
  toggleSound: () => set((s) => ({ sound: !s.sound })),
  reset: () => set((s) => ({ level: 1, seen: {}, stolen: {}, vaultOpen: false, finished: false, sound: s.sound })),
}), { name: "heist", storage: createJSONStorage(safe), skipHydration: true }));
