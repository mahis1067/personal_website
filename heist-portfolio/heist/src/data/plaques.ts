import type { Exhibit } from "@/types";
const pl = (id: string, level: 1 | 2 | 3 | 4, left: number, top: number, w: number, h: number, name: string, body: string, thought: string): Exhibit =>
  ({ id, level, kind: "plaque", label: "PLAQUE\n" + name, title: name.toUpperCase(), body, thought, pos: { left: left + "%", top: top + "%", width: w + "%", height: h + "%" } });
export const PLAQUES: Exhibit[] = [
  pl("plaque-how", 1, 6, 30, 18, 22, "HOW TO PLAY", "1. Click exhibits to examine them.\n2. Press STEAL on fragments you like; they go in your 🎒 BAG.\n3. Use NEXT LEVEL ▶ in the corner to move on.\n4. In the Vault, crack the 4-digit lock, steal from the résumé, then close the door and RUN.\n5. Your personal HAUL appears at the end. QUICK ACCESS skips straight to the résumé.", "Quiet. Educational. Suspiciously unguarded."),
  pl("plaque-museum", 1, 70, 34, 18, 20, "The Museum", "Est. 1995. Four exhibits, one very valuable collection. [EDIT]", "Fancy lettering. Probably expensive."),
  pl("plaque-statement", 1, 38, 70, 24, 16, "Artist's Statement", "[EDIT: one or two sentences on what you like to build.]", "Bold words for a quiet lobby."),
  pl("plaque-2a", 2, 4, 62, 26, 14, "The Collection", "Every statue is an experience. Click one to read the story. [EDIT]", "Marble. Cold. Judging me."),
  pl("plaque-2b", 2, 68, 62, 26, 14, "Curator's Note", "[EDIT: how these experiences connect.]", "I do enjoy a curator's note."),
  pl("plaque-3a", 3, 4, 72, 26, 12, "Masterpieces", "Six projects. Click one to look closer. [EDIT]", "This room has Wi-Fi. Suspicious."),
  pl("plaque-3b", 3, 68, 72, 26, 12, "Built With", "[EDIT: Python, Java, SQL, Plotly, Supabase...]", "A tech stack. Fancy."),
  pl("plaque-4", 4, 4, 50, 22, 18, "RESTRICTED", "Staff only. The code is the year the museum opened. [EDIT]", "Staff only? Rude. Challenge accepted."),
];
