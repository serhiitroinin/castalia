# Castalia

A crafted SVG icon library, named after the province in Hermann Hesse's *The Glass Bead Game*, where one symbol language could express everything.

**Browse the icons: <https://serhiitroinin.github.io/castalia/>**

- **1,423 icons** for everyday interface work. Common synonyms are aliased in the search tags, so searching gear finds settings.
- Soft squircle style ([design statement](docs/design-statement.md)). Each size is a separate drawing, not a scaled copy:
  - **UI** at 16, 20 and 24px, on a 24 grid with one 1.5px stroke.
  - **Solid** variants of 383 icons, for active and selected states.
  - **Display** at 48px and up, with a 2.5px stroke and 1.25px hairlines.
- **339 animatable icons**. Each ships named parts and a motion spec that doesn't depend on any animation library.
- Icons are written in a TypeScript construction DSL and compiled to plain SVG you can copy and paste.
- Every icon passes automated checks: lint, pixel metrics at 16px, ink weight, and a near-copy check. It also takes a blind naming test, where judges who see only the drawing must say what it is. Icons that pass only weakly are listed in [`docs/weak-icons.md`](docs/weak-icons.md).

Status: pre-alpha. No npm package yet, so copy the SVGs from [`build/`](build) or from the site. Every design decision is recorded in [`docs/decisions.md`](docs/decisions.md).

## Using an icon

```html
<!-- build/ui/bell.svg — inherits text color, scales from 16 to 24px -->
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"
     fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">…</svg>
```

Pick the drawing made for your render size:

| Render size | Folder |
| --- | --- |
| 16px | `build/ui-16/` |
| 20px | `build/ui-20/` |
| 24px | `build/ui/` |
| 40px and up | `build/display/` |

Solid variants are in the matching `ui-solid*` folders.

## Layout

```
rulebook/          written rules and tokens (stroke, radii, motion)
icons/             one construction per concept (TypeScript DSL)
packages/dsl       construction primitives
packages/compiler  DSL → SVG (squircle corners, optical sizing, pixel snapping, solid passes)
packages/lint      hard-rule checks
packages/motion    motion spec schema and generators (CSS, Motion, Reanimated)
pipeline/research  library harvest and concept merge
pipeline/render    resvg contact sheets
pipeline/climb     automated checks and blind naming test → briefs for redraws
build/             generated SVGs and motion specs (committed)
apps/site          the icon browser deployed to GitHub Pages
research/          research outputs (concept list, library overview)
```

## Development

Node 22+ and pnpm.

```sh
pnpm install
pnpm build      # compile every icon into build/
pnpm test
```

## License

MIT. The concept names and search tags in `research/` were gathered from the public metadata of other open-source icon libraries; no artwork from them is included.
