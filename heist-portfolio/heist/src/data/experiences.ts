import type { Exhibit } from "@/types";
const st = (id: string, n: number, left: number, name: string, title: string, body: string, thought: string): Exhibit =>
  ({ id, level: 2, kind: "statue", sprite: `statue-${n}`, label: name, title, body, thought, pos: { left: left + "%", top: "12%", width: "28%", height: "42%" } });
export const STATUES: Exhibit[] = [
  st("stem", 1, 4, "STEM CLUB\nEvent Coordinator", "STEM CLUB: EVENT COORDINATOR", "[EDIT] Confirm these details. Fragments below came from your original brief.", "Looks like this person has been busy."),
  st("cssa", 2, 36, "CSSA\nDirector, External Events", "CYBERSECURITY STUDENT ASSOCIATION", "Director of External Events (Aug 2026-present). Organizing networking events and co-facilitating technical workshops.", "Over 60 attendees? That's quite an operation."),
  st("ccna", 3, 68, "CCNA\nCertification", "CISCO CCNA", "Cisco CCNA certified (Jul 2026), plus independent GNS3 network labs. Also: Google AI Essentials, CS50x.", "That's quite an accomplishment."),
];
