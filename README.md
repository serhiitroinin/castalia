# Castalia

A crafted SVG icon library, named after the province in Hermann Hesse's *The Glass Bead Game*, where one symbol language could express everything.

- **Core** (~1,200 concepts), **seven domain packs** (AI, Dev/infra, Health, Maps, E-commerce, Media, Coffee) and a **brands** pack (~155).
- Soft squircle style ([design statement](docs/design-statement.md)). Each size is its own drawing: **UI** at 16 / 20 / 24px (24 grid, one 1.5px stroke), **solid** variants for active states and **Display** (48 grid, 2.5 / 1.25 hairline) for 40px and up.
- Icons are authored in a TypeScript construction DSL and compiled to plain, copy-pasteable SVG.
- Every icon passes automated checks (lint, 16px pixel metrics, ink weight, near-copy) and a blind naming test: judges who see only the drawing must say what it is.
- Animatable icons ship named parts and an environment-agnostic motion spec.

Status: private, pre-alpha. See [`docs/decisions.md`](docs/decisions.md) for every design decision and [`docs/plan.md`](docs/plan.md) for the phase plan.

## Layout

```
rulebook/          written rules + tokens (stroke, radii, motion)
packages/dsl       construction primitives
packages/compiler  DSL → SVG (squircle corners, optical, pixel snapping, solid passes)
packages/lint      hard-rule checks
packages/motion    motion spec schema + generators (css, motion, reanimated)
packages/castalia  npm package: SVGs + React components
packages/cli       npx castalia add …
icons/             one construction per concept
pipeline/research  library harvest, concept merge, usage scan
pipeline/render    resvg contact sheets
pipeline/climb     L1 checks + blind naming test → briefs for redraws
build/             generated SVGs (committed)
apps/site          browse / copy / review
research/          research outputs (concepts.json, library overview)
```
