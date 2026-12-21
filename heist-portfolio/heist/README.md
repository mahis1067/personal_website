# The Great Portfolio Heist
Next.js (App Router) + TypeScript + Zustand + Framer Motion. Run: `npm install && npm run dev`. Deploy: push to GitHub, import in Vercel.

## Edit your content (all in `src/data`)
- `profile.ts` name, email, LinkedIn, GitHub. `config.ts` vault code (1995), decor positions, level thoughts.
- `projects.ts` the 6 projects (TTCGraph, HELIX, Minigit, CurrenSee, CETA, PICK IT UP). `experiences.ts` statues. `plaques.ts`, `gallery.ts`, `resume.ts`.
- `collectibles.ts` every stealable fragment (set `exhibitId` to the exhibit it belongs to).
Anything marked `[EDIT]` is a placeholder; I did not invent details for CETA or PICK IT UP.

## Drop in your art (missing files show a labelled placeholder automatically)
- `public/sprites/`: candle, plant, vase, clock, frame, mirror, bulb, pc, dish, flashlight, alarm, statue-1, statue-2, statue-3 (`.png`, transparent)
- `public/photos/`: portrait.jpg, resume.jpg, gallery-1..5.jpg (square)
- `public/photos/projects/`: ttcgraph, helix, minigit, currensee, ceta, pickitup (`.jpg`)
- `public/resume.pdf`
