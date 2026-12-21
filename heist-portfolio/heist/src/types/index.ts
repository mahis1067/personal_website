export type Category = "Portraits" | "Experiences" | "Technical Projects" | "Skills" | "Education and Certifications" | "Leadership";
export interface Collectible { id: string; title: string; category: Category; description: string; exhibitId: string; skill: string }
export type Kind = "portrait" | "gallery" | "plaque" | "statue" | "project" | "vault";
export interface Exhibit {
  id: string; level: 1 | 2 | 3 | 4; kind: Kind; label: string; title: string; body: string; thought: string;
  pos: { left: string; top: string; width: string; height: string };
  image?: string; sprite?: string; demo?: "split" | "graph" | "network"; tech?: string[]; links?: { label: string; url: string }[];
}
