# Castalia

A crafted SVG icon library, named after the province in Hermann Hesse's *The Glass Bead Game*, where one symbol language could express everything.

- **Core** (~1,200 concepts), **seven domain packs** (AI, Dev/infra, Health, Maps, E-commerce, Media, Coffee) and a **brands** pack (~155).
- **UI** masters (24 grid, 1.75 stroke), **solid** variants for active states and **Display** masters (48 grid, 2.5 / 1.25 hairline) for 40px and up.
- Icons are authored in a TypeScript construction DSL and compiled to plain, copy-pasteable SVG.
- Every icon is hill-climbed against the same concept in Lucide, Phosphor, Tabler, Material Symbols and Iconoir, and has to beat them in a blind council (Opus, Codex, Muse).
- Animatable icons ship named parts and an environment-agnostic motion spec.

Status: private, pre-alpha. See [`docs/decisions.md`](docs/decisions.md) for every design decision and [`docs/plan.md`](docs/plan.md) for the phase plan.

## Layout

```
rulebook/          written rules + tokens (stroke, radii, motion)
packages/dsl       construction primitives
packages/compiler  DSL → SVG (signature, optical, solid passes)
packages/lint      hard-rule checks
packages/motion    motion spec schema + generators (css, motion, reanimated)
packages/castalia  npm package: SVGs + React components
packages/cli       npx castalia add …
icons/             one construction per concept
pipeline/research  library harvest, concept merge, usage scan
pipeline/render    resvg contact sheets
pipeline/climb     generate → lint → render → judge → select
build/             generated SVGs (committed)
apps/site          browse / copy / review
research/          research outputs (concepts.json, library overview)
```
