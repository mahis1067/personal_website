import type { Exhibit } from "@/types";
const cols = [3, 35, 67], rows = [6, 38];
const links = [{ label: "GitHub", url: "[URL]" }, { label: "Live demo", url: "[URL]" }];
const pj = (i: number, id: string, name: string, body: string, thought: string, tech: string[], demo?: Exhibit["demo"]): Exhibit => ({
  id, level: 3, kind: "project", label: name, title: name.toUpperCase(), body, thought, tech, links, demo,
  image: `/photos/projects/${id}.jpg`, pos: { left: cols[i % 3] + "%", top: rows[Math.floor(i / 3)] + "%", width: "29%", height: "30%" },
});
// 6 projects, each with its own photo: public/photos/projects/<id>.jpg
export const PROJECTS: Exhibit[] = [
  pj(0, "ttcgraph", "TTCGraph", "Interactive TTC transit graph. 5 subway lines, 11 streetcars, 100+ stations. Graded 91%.\n[EDIT: your contributions and challenges]", "An interactive transit graph... I wonder how it works.", ["Python", "Plotly", "Dash"], "graph"),
  pj(1, "helix", "HELIX Project", "Dining Hall Intelligence: a decision-tree prediction system to cut dining hall food waste (HELIX case competition, Nov 2026). Mock data: 500 rows across 10 dining halls and cafes.\n[EDIT: results and your role]", "Predicting leftovers. Now that's a heist worth planning.", ["Decision tree", "Data modelling"]),
  pj(2, "minigit", "Minigit", "A version control system built from scratch in Python for the CS Student Union (10+ tickets).\n[EDIT: commands implemented, challenges]", "A VCS from scratch. Brave.", ["Python", "Git internals"]),
  pj(3, "currensee", "CurrenSee", "Finances between Friends: shared expenses and money transfers. 4-person team, Clean Architecture.\n[EDIT: your individual contributions]", "Interesting. I should take a closer look.", ["Java", "Clean Architecture", "Supabase", "REST API"], "split"),
  pj(4, "ceta", "CETA Case Comp", "[EDIT: describe the CETA case competition, your team, and the outcome.]", "A case competition? Big stakes.", ["[EDIT]"]),
  pj(5, "pickitup", "PICK IT UP Website", "[EDIT: describe the PICK IT UP website, who it is for, and what you built.]", "A whole website. Let's see the blueprints.", ["[EDIT]"]),
];
