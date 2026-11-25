# Castalia design statement (v2, 2026-11-24)

Castalia is a soft, friendly, precise stroke icon set. Its character comes from rules
applied everywhere (smooth squircle corners, soft pillow forms, small highlights), not from
one-off devices. The meaning of each icon stays conventional; the style is what's distinctive.

References for taste (never for tracing): Hugeicons (bubbly corners), Iconly (soft
organic curves), Fluent (small details that earn their place). Background research:
[research/iconography.md](research/iconography.md).

This replaces the `chamfer-tr` signature (one sharp top-right corner per icon). It read as a
gimmick, and judging each icon against other libraries pulled the set toward generic shapes.

## Priorities

When rules conflict: **clarity > consistency > character**. An icon that is hard to read at
16px is wrong no matter how well it follows the rules.

## Grid

- Canvas 24×24 with 2px padding, so the live area is 20×20. Centrelines stay inside it; ink may
  reach half a stroke into the padding (plus up to a quarter pixel of snapping).
- Guide shapes for equal visual weight: circle 20, square 18, portrait rectangle 16×20,
  landscape rectangle 20×16.
- Round and pointed forms may overshoot the live area by up to 0.25 (the alert blob tops out
  at 1.9).
- Front view only. No perspective or 3/4 views.
- Weight is checked by eye on a blurred row of the whole set: no icon should read clearly
  lighter or heavier. Small diagonal objects (pencil) are drawn larger to match.

## Stroke

One physical stroke at UI sizes, lighter at display size.

| Size | Stroke (px) | Stroke in 24-unit space |
|---|---|---|
| 16 | 1.5 | 2.25 |
| 20 | 1.5 | 1.8 |
| 24 | 1.5 | 1.5 |
| 48 | 2.5 | 1.25 |

- Line ends and joins are round everywhere. No square or butt ends, no mitred joins.

## Sizes ship as separate drawings

Each icon is authored once and compiled into a drawing per size (16, 20, 24, 48). Each drawing has
its own stroke, drops the details that size can't hold, and is snapped to that size's pixel grid.
A single SVG scaled to every size can't be crisp.

**Pixel snapping (16, 20, 24).** A 1.5px stroke is crisp when its centre line sits at
`k/2 + 0.25` px. At 2x it then covers exactly 3 device pixels; at 1x one edge lands on a pixel
boundary. The compiler snaps anchor coordinates (horizontal and vertical lines, the extremes of each
curve, dots) to that grid, at most a quarter pixel each way, and moves every other point
proportionally between the anchors, like font hinting. Distinct strokes never merge: when two anchors
round to the same spot, the second moves one step further.

Measured on the seed set, blurry edge pixels at 2x drop from 39% to about 25% at 16 and 20.
Diagonals and free curves (pencil, heart, gear) can't be made crisp, and lines on the exact centre
(x = 12) shift a quarter pixel at 16.

## Corners and forms

- Container corners are squircles: the curve reaches **5 units** along each edge and the
  Bézier handles run **0.8** of the way to the corner. This gives a smooth curve with no
  visible start point.
- On small shapes the reach shrinks to fit (never more than about 45% of an edge).
- Nested shapes keep the corners concentric: inner reach = outer reach minus the gap.
- Small joints (folder tab, file fold) use a reach of about 1.2–2.
- **Pointed conventional shapes become soft forms** when they stay recognisable. The warning
  sign is a smooth rounded trigon (`r = 1 + 0.1·cos 3θ`, 19 wide), not a triangle with rounded
  corners. A shape whose sides bow out but whose corners stay tight looks lumpy. Use one continuous
  curve.

## Details

- A detail ships only at the sizes where it stays visible. Its gap to the nearest stroke must be
  at least the stroke at that size.
- Each detail is tagged with the smallest size it appears at (24, 20 or 16); the smaller
  drawings drop the rest.
- Dots are zero-length round-capped strokes.
- A detail must say something: the text lines on a file, the tab of a folder, the date dots on a
  calendar.
- **Highlights** are the house detail: a short arc inside a soft form, upper left, as if lit
  (search lens from 20, heart and bell from 24). They give the set its crafted feel and are the
  first thing dropped at small sizes.
- No details that read as clothing or decoration (a collar on the user, seams on the mail).

## Solid variant

- Same silhouette as the outline.
- Solid means *selected / active state*, never emphasis.
- The container is filled; interior details (lines, dots, highlights) are cut out at stroke width.
- Parts outside the container (calendar rings, bell clapper and knob) stay drawn as lines.
- Open shapes close to fill (the user's shoulders).
- Round holes are cut as filled discs (gear: r 2.75).
- **Search** keeps the lens hollow and doubles the handle weight. A filled lens reads as a dot.
- Arrows, chevrons and other direction glyphs have no solid. A selected state doesn't apply to them.

## Modifiers

- Badges (plus, check, slash, dot) sit bottom-right inside a circle of about 9 units.
- The base icon is cut back by a 1.5-unit gap around the badge.

## Metaphors

- Use the conventional metaphor; never reinvent search, home, gear, trash, close or menu.
- One concept, one picture. Names describe the object (`bell`), not the function.
- Asymmetric icons only where direction matters; those mirror in RTL.
- Other libraries are compared only to confirm a metaphor, never for style.

## Seed set

The first 12 icons, judged as a set (2026-11-24), define the style: search, file, folder,
calendar, mail, bell, user, gear, heart, pencil, alert, arrow.

| Icon | Settled shape |
|---|---|
| arrow | Shaft plus short open head (4.5 wings), not a full-width chevron |
| alert | Blob trigon with a 4.5 stem and a dot |
| mail | Squircle envelope with a rounded flap; nothing on the lower half |
| user | Head r 4.25 and open shoulders; no collar |
| pencil | Short rounded pencil at 45°, ferrule bands from 20 |

## Checks (automated gate)

- Stroke widths, caps and joins match the size table.
- Everything stays inside the 20×20 live area, apart from intentional overshoot.
- Gap ≥ stroke at every shipped size, after details are dropped.
- Ink density after blur stays within tolerance of the starter-set median.
- Blurry-pixel share at 16/20 (2x) is reported per icon after snapping.
- Silhouettes within the set don't collide (menu / list / filter, import / export).
- Each icon's paths are compared with the reference sets to catch near-copies.
- Before release, a free-response naming test with a few people; anything named correctly by
  fewer than ~80% gets redrawn.
