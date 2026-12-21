import type { Category } from "@/types";
export const CONFIG = {
  vaultCode: "1995", introPassword: "HEIST1995", sirenMs: 4500,
  levelNames: ["", "LEVEL 01: IDENTITY", "LEVEL 02: THE COLLECTION", "LEVEL 03: THE MASTERPIECES", "LEVEL 04: THE VAULT"],
  enter: ["", "I can't believe they left the entrance this exposed...", "This place is much bigger than I expected.", "Six masterpieces. Each one has a screen.", "Red lights. Time to be quick."],
};
export const CATEGORIES: Category[] = ["Portraits", "Experiences", "Technical Projects", "Skills", "Education and Certifications", "Leadership"];
// Placeholder emoji shown until you drop /public/sprites/<name>.png
export const EMOJI: Record<string, string> = { candle: "🕯️", plant: "🪴", vase: "🏺", clock: "🕰️", frame: "🖼️", mirror: "🪞", bulb: "💡", pc: "🖥️", dish: "📡", flashlight: "🔦", alarm: "🚨", "statue-1": "🗿", "statue-2": "🗿", "statue-3": "🗿" };
export type Deco = [string, number, number, number]; // sprite, left%, top%, size px
export const DEC: Record<number, Deco[]> = {
  1: [["clock", 20, 3, 34], ["plant", 36, 62, 44], ["vase", 64, 60, 40], ["plant", 90, 62, 46], ["candle", 31, 20, 26], ["candle", 66, 20, 26], ["frame", 78, 10, 38], ["mirror", 90, 30, 34]],
  2: [["clock", 47, 3, 32], ["candle", 33, 22, 26], ["candle", 66, 22, 26], ["plant", 1, 72, 44], ["plant", 92, 72, 44], ["frame", 47, 24, 36], ["vase", 47, 62, 40]],
  3: [["bulb", 47, 1, 28], ["pc", 1, 74, 36], ["dish", 60, 74, 36], ["plant", 92, 74, 42], ["candle", 1, 30, 26], ["candle", 95, 30, 26]],
  4: [["alarm", 8, 5, 36], ["alarm", 88, 5, 36], ["flashlight", 30, 70, 32], ["plant", 92, 70, 42], ["candle", 30, 12, 26], ["candle", 69, 12, 26]],
};
