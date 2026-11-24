# @castalia/dsl

Icons are written as TypeScript constructions, not drawn. A construction gets a
context (`ctx`) for the active size and returns named parts built from a small set
of primitives. Every number it is allowed to use comes from `@castalia/rulebook`
through `ctx`.

```ts
import { container, defineIcon, line, part, polygon } from '@castalia/dsl';

export default defineIcon({
  id: 'chat',                 // kebab-case, object first, closed modifier vocabulary
  tier: 'standard',           // lean | standard | rich: sets the element budget
  tags: ['message', 'comment'],
  solid: true,                // also build ui-solid
  parts: ({ p, r, solid }) => ({
    bubble: container(
      polygon(
        [
          [...p(3.5, 4.5), r.outer],
          [...p(20.5, 4.5), r.outer],
          [...p(20.5, 17), r.outer],
          [...p(8.5, 17), r.detail],
          [...p(3.5, 19.75), r.detail],
        ],
        { fill: true, gap: { at: p(16.5, 4.5), mode: 'break', priority: 1 } },
      ),
    ),
    ...(solid ? {} : { text: [line(p(8, 9), p(16, 9)), line(p(8, 12.75), p(13, 12.75))] }),
  }),
});
```

## Context

| field | meaning |
| --- | --- |
| `size`, `variant`, `tier`, `grid` | active size (`ui` 24 grid, `display` 48 grid), `outline`/`solid`, tier, grid tokens |
| `display`, `solid` | booleans to branch on: add detail at Display, simplify for solid |
| `p(x, y)`, `s(n)` | write coordinates in UI units once; they scale ×2 at Display |
| `r.outer`, `r.inner`, `r.detail` | the radius scale (anything else fails `radius-scale` lint) |
| `stroke`, `hw` | main stroke and half of it. Keylines are ink extents, so a centreline sits `hw` inside one |
| `center` | grid centre |

The UI live area is 2..22, which puts centrelines between 2.875 and 21.125.

## Primitives

| primitive | notes |
| --- | --- |
| `line(a, b)` | straight stroke |
| `polyline(points)` / `polygon(points)` | vertices may carry a radius: `[x, y, r]` |
| `roundedRect(x, y, w, h, r)` | `r` is a number or per-corner `[tl, tr, br, bl]` |
| `container(shape, { keep })` | marks the icon's outer body. The locked `chamfer-tr` signature cuts its top-right vertex with a pixel-snapped 45° chamfer (the longest leg of 4.5 / 3 / 1.5 UI that is at most 0.4 of both edges and clears other strokes; none fits → a sharp mitred corner) and tightens every other corner to `r.outer` × 0.5 (kept `r.outer` / `r.inner` vertices halve too); the `corner` / `corner-tr` variants sharpen the bottom-left / top-right vertex instead. `keep` indices (features: tail, dog-ear, tab, apex) keep their shape: if a `keep` vertex holds the top-right, the feature wins and nothing is cut |
| `arc(c, r, startDeg, endDeg)` | 0° = east, positive = clockwise on screen |
| `circle(c, r)` | always starts at 12 o'clock and runs clockwise |
| `path(d)` | escape hatch: `M L H V C S Q T A Z` (circular arcs only) |
| `lens(c, r, { handle, angle })` | magnifier: an overshooting circle plus a handle with a default `meet` gap site at the rim |
| `badge(modifier)` | modifier glyph at the rulebook badge position. The compiler knocks the base out around it (gap token). One per icon, outline only |
| `hairline(...els)` | secondary weight. Display size and `rich` tier only |
| `dot(c, r?)` | filled accent |

Element options (last argument of every primitive):

- `fill`: closed shape that becomes `fill="currentColor"` in the solid variant
- `hole`: in solid, merges into the previous fill as an even-odd cut-out
- `gap: { at, mode, priority }`: a construction-marked site for a breathing gap.
  `break` cuts across a stroke, `meet` trims the stroke end that meets another
  stroke, `cross` opens a stroke where another crosses it. The `gaps` and `hybrid`
  signatures choose at most one site per icon: highest priority first, and never
  a cut that would remove half a stroke.
- `overshoot`: optical overshoot (round shapes grow by the rulebook factor, clamped to the live area)
- `signature`: open-form signature override for icons without a container
  (rulebook/README.md, "Open forms"). `'here'` puts the squared terminal or mitred
  joint on this element; a point (`p(x, y)`) picks this element's terminal or joint
  nearest it, such as an arrowhead tip; `'none'` keeps it off this element.
  `part(elements, { signature: 'none' })` opts a whole part out.

## Parts and motion

Each key of the returned object is a part, emitted as
`<g data-part="name" data-origin="x y">`. Use `part(elements, { origin })` to set
a pivot. Without one, the origin is the centre of the part's bounding box.

```ts
lid: part([line(p(3.5, 6.5), p(20.5, 6.5)), handle], { origin: p(3.5, 6.5) }), // hinge
motion: {
  recipes: [{
    name: 'lift', trigger: 'hover',
    tracks: [{ part: 'lid', property: 'rotate', duration: 'md', easing: 'ease.back-out',
               keyframes: [{ at: 0, value: 0 }, { at: 0.5, value: -15 }, { at: 1, value: 0 }] }],
  }],
},
```

The compiler writes `<id>.motion.json` (parts, origins, path lengths, recipes).
`@castalia/motion` turns that file into CSS.

## Determinism

Geometry is normalised before output. Open paths start at the top-most point
(then left-most), closed paths run clockwise, and numbers are printed with at most
3 decimals. The same source always produces the same bytes.

## Samples

`icons/` holds home, chat, search, file, bell (hover ring with body and clapper
pivots) and trash (lid hinge on hover).
