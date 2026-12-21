import type { Exhibit } from "@/types";
import { P } from "./profile";
import { PLAQUES } from "./plaques";
import { STATUES } from "./experiences";
import { PROJECTS } from "./projects";
export const EXHIBITS: Exhibit[] = [
  { id: "portrait", level: 1, kind: "portrait", label: "PORTRAIT\nThe Artist", title: "THE ARTIST", image: "/photos/portrait.jpg", thought: "Interesting. This looks like one of the museum's most valuable pieces.",
    body: `${P.bio}\n${P.edu}\n\nCONTACT\nEmail: ${P.email}\nLinkedIn: ${P.linkedin}\nGitHub: ${P.github}`, pos: { left: "36%", top: "8%", width: "28%", height: "46%" } },
  { id: "gallery", level: 1, kind: "gallery", label: "PHOTO GALLERY\nScroll the wall", title: "PHOTO GALLERY", body: "Scroll through the photos. [EDIT captions in src/data/gallery.ts]", thought: "Looks like this person has been busy.", pos: { left: "4%", top: "58%", width: "30%", height: "30%" } },
  ...PLAQUES, ...STATUES, ...PROJECTS,
  { id: "vault", level: 4, kind: "vault", label: "🔒 VAULT DOOR\n[ 4-DIGIT LOCK ]", title: "THE VAULT", body: "", thought: "This must be where they keep the most valuable information.", pos: { left: "30%", top: "10%", width: "40%", height: "56%" } },
];
