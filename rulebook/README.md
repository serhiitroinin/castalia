# Castalia rulebook (v2)

The style rules are in [docs/design-statement.md](../docs/design-statement.md). This package
holds the numbers behind them: `tokens.ts` is the only place the DSL, compiler, linter and
motion generators read a value from. Change a token here, never in an icon.

## Where each rule lives

| Rule (design statement) | Token |
| --- | --- |
| Canvas, padding, live area, guide shapes | `ui`, `display` (`viewBox`, `padding`, `live`, `keylines`) |
| One physical stroke per size | `pixelStroke` (16 / 20 / 24 → 2.25 / 1.8 / 1.5 units), `display.stroke` 2.5 in 48-space |
| Per-size drawings | `PixelSize`, `pixelSizes`, `pixelGrid(px)` (the grid tokens for one pixel size) |
| Heavy weight | `heavyFactor` (2× the stroke) |
| Squircle corners | `reaches` (corner sizes), `squircle.handle` (0.8), `squircle.fit` (45% of an edge) |
| Radii | `radii.outer / inner / detail`, `allowedRadii(size)` |
| Details per tier | `detailBudgets` (lean / standard / rich), `hairlineAllowed` |
| Gap ≥ stroke | `minGap` |
| Overshoot | `optical.overshoot` (×1.04), `optical.bleed` (how far it may enter the padding) |
| Pixel snapping at 16 / 20 / 24 | `optical.snap` (anchors to `k/2 + .25` px; others warp between) |
| Ink density in the set | `optical.density` (lint warning, k nearest seed icons, band 0.5–1.7) |
| Badges | `badge` (centre, radius, knockout gap), `modifiers` |
| Seed set | `goldenIds`: the 12 icons the style is checked against |

## Naming

Ids are kebab-case, object first, with no digits. Modifiers come last and only from
the closed vocabulary in `modifiers`. Words in `forbiddenNameWords` (add, remove, delete,
new, close, outline, filled, solid, icon, …) never appear in an id. Variants live in
folders, never in names.

## Motion

Durations: xs 120, sm 200, md 320, lg 520, xl 900 ms. Easings: linear,
ease.out / in / in-out / back-out, spring.snappy / gentle / bouncy (CSS `linear()`).
Triggers: hover, state (`.is-active`), loop (`.is-loading`), once, reveal. Every
recipe respects `prefers-reduced-motion`.

Amplitudes: rotate 8 / 15 / 25°, translate 0.5 / 1 / 2 units, scale 4 / 8 / 15 %
(sm / md / lg). Motion characters bundle them: `precise` (md, ease.out, sm amplitude,
the default) and `playful` (lg, spring.bouncy, lg amplitude). A recipe that sets
`character` must use that character's duration and easing on every track; the schema
check enforces it. Bell, gear and heart ship one hover recipe of each character.
Shared recipe builders live in `icons/_motion.ts`; the loader skips `_`-prefixed
modules, so helpers never register as icons.

## Checks

- `packages/lint`: hard rules per drawing (strokes, live area, gaps, radii, budgets, naming).
- `pipeline/climb`: the L1 gate (lint in every target, 16px pixel metrics, ink against the
  seed set, near-copy check) and the blind naming test. See
  [pipeline/climb/ORCHESTRATION.md](../pipeline/climb/ORCHESTRATION.md).
