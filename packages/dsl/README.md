# @castalia/dsl

Icons are written as TypeScript constructions, not drawn. A construction gets a
context (`ctx`) for the active size and returns named parts built from a small set
of primitives. Every number it is allowed to use comes from `@castalia/rulebook`
through `ctx` or the `reaches` ladder. Style rules: [docs/design-statement.md](../../docs/design-statement.md).

```ts
import { defineIcon, line, part, polygon } from '@castalia/dsl';

export default defineIcon({
  id: 'folder',               // kebab-case, object first, closed modifier vocabulary
  tier: 'lean',               // lean | standard | rich: sets the element budget
  tags: ['directory', 'files'],
  solid: true,                // also build the solid targets
  parts: ({ p, s }) => ({
    folder: part([
      polygon(
        [
          [...p(2.5, 4), s(3.5)],     // third number: squircle reach at this vertex
          [...p(9.5, 4), s(1.2)],
          [...p(11.8, 6.5), s(1.2)],
          [...p(21.5, 6.5), s(4.5)],
          [...p(21.5, 20), s(4.5)],
          [...p(2.5, 20), s(4.5)],
        ],
        { fill: true },
      ),
      line(p(2.5, 10.5), p(21.5, 10.5), { knock: true, min: 20 }), // front flap, from 20px
      line(p(15, 15.5), p(18, 15.5), { knock: true, min: 24 }),    // label, from 24px
    ]),
  }),
});
```

The compiler runs the construction once per target (`ui-16`, `ui-20`, `ui`, the
solids, `display`), drops details below their `min`, draws the corners as
squircles, pixel-snaps the 16/20/24 drawings, and writes one SVG per target.

## Context

| field | meaning |
| --- | --- |
| `size`, `variant`, `tier`, `grid` | active size (`ui` 24 grid, `display` 48 grid), `outline`/`solid`, tier, grid tokens |
| `display`, `solid` | booleans to branch on: add detail at Display, simplify for solid |
| `p(x, y)`, `s(n)` | write coordinates and lengths in UI units once; they scale ×2 at Display |
| `r.outer`, `r.inner`, `r.detail` | the radius scale (5 / 3.5 / 1.2 at UI) |
| `stroke`, `hw` | the stroke for this target and half of it. Guide shapes measure ink, so a centreline sits `hw` inside one |
| `center` | grid centre |

## Primitives

| primitive | notes |
| --- | --- |
| `line(a, b)` | straight stroke |
| `polyline(points)` / `polygon(points)` | vertices may carry a squircle reach: `[x, y, reach]` (from `reaches`, clamped to 45% of an edge) |
| `roundedRect(x, y, w, h, r)` | `r` is a number or per-corner `[tl, tr, br, bl]`; corners are squircles |
| `arc(c, r, startDeg, endDeg)` | 0° = east, positive = clockwise on screen |
| `circle(c, r)` | always starts at 12 o'clock and runs clockwise |
| `path(d)` | escape hatch: `M L H V C S Q T A Z` (circular arcs only) |
| `smoothClosed(points)` | closed Catmull-Rom curve through points, for soft forms (gear, alert trigon) |
| `polarPoints(c, r(θ), n)` | samples a polar formula for `smoothClosed` (θ = 0 up, clockwise) |
| `transformPath(d, { scale, rotate, about })` | path data authored in UI units, rotated and scaled (pass `scale: s(1)`) |
| `lens(c, r, { handle, angle })` | magnifier: an overshooting circle plus a handle leaving the rim |
| `badge(modifier)` | modifier glyph at the rulebook badge position. The compiler knocks the base out around it. One per icon |
| `hairline(...els)` | secondary weight. Display size and `rich` tier only |
| `dot(c, r?)` | filled accent; default radius from the rulebook |

## Element options

Last argument of every primitive:

- `fill`: closed shape that is filled in the solid variant
- `hole`: in solid, cut out of the preceding filled shape (even-odd), at the size it should appear
- `knock`: in solid, cut out of the filled shapes as a stroke (interior lines, dots, highlights)
- `min`: smallest UI pixel size the detail ships at (16 / 20 / 24); smaller drawings drop it; Display keeps it
- `weight`: `main`, `hairline` (use `hairline()`), or `heavy` (2×, solid emphasis only)
- `overshoot`: round shapes grow by the rulebook factor and may bleed slightly into the padding
- `direction`: `auto` (default) or `as-authored`

Icon-level flags: `glyph: true` for abstract marks with no object behind them (x, check,
chevrons, bare arrows), which are checked on the lean-glyph rule; `solid: true` to build
solid targets.

## Parts and motion

Each key of the returned object is a part, emitted as
`<g data-part="name" data-origin="x y">`. Use `part(elements, { origin })` to set
a pivot. Without one, the origin is the centre of the part's bounding box.

```ts
clapper: part([dot(p(12, 20))], { origin: p(12, 17.25) }), // pivot above the part
motion: {
  recipes: [{
    name: 'ring', trigger: 'hover',
    tracks: [{ part: 'clapper', property: 'rotate', duration: 'md', easing: 'ease.out',
               keyframes: [{ at: 0, value: 0 }, { at: 0.5, value: -15 }, { at: 1, value: 0 }] }],
  }],
},
```

The compiler writes `<id>.motion.json` (parts, origins, path lengths, recipes).
`@castalia/motion` turns that file into CSS. Shared recipe builders live in `icons/_motion.ts`.

## Determinism

Geometry is normalised before output. Open paths start at the top-most point
(then left-most), closed paths run clockwise, and numbers are printed with at most
3 decimals. The same source always produces the same bytes.

## Samples

`icons/` holds the 12 seed icons (`goldenIds`). Good starting points: folder (squircle
reaches, `knock` + `min`), calendar (`rich` tier, dots from 24px), gear (`smoothClosed` +
`polarPoints`), bell (parts with pivots and two motion characters).
