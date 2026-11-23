# Castalia rulebook (draft)

`tokens.ts` holds every number the DSL, compiler, linter and motion generators may
use. Change a token here, not in an icon. This draft covers Phase 1. The signature
will be chosen in the bake-off (`signature.selected` is `null` until then).

## Grid

| | UI | Display |
| --- | --- | --- |
| viewBox | 24 | 48 |
| padding / live area | 2 / 20 | 4 / 40 |
| main stroke | 1.75 | 2.5 |
| hairline | none | 1.25 (rich tier only) |
| radii outer / inner / detail | 3 / 2 / 1 | 4.8 / 3.2 / 1.6 |
| min parallel ink gap | 1.5 | 2.5 |
| badge centre / radius / knockout gap | (18,18) / 3 / 1.5 | (36,36) / 6 / 2.4 |

Keylines (circle 20, square 18, portrait 16×20, landscape 20×16 at UI) measure
**ink**, not centreline. A stroke centreline sits half a stroke inside its keyline.
The linter checks ink extents, including mitre tips.

## Tiers

Element budget (UI / Display): lean 4 / 6, standard 7 / 10, rich 9 / 14.
Display may add detail and hairlines (rich only). It never changes the metaphor.

## Signature variants (bake-off)

- **control**: no signature.
- **corner**: every container gets the outer radius on all corners except the
  bottom-left, which is sharp with a mitre join.
- **gaps**: one breathing gap per icon, at a construction-marked site, cut to the
  gap token (1.5 UI).
- **hybrid**: corner on containers, plus a gap only where strokes meet or cross,
  never on a container.

## Optical

Round shapes marked `overshoot` grow by ×1.04, clamped to the live area.
Visual-centre and density passes are TODO hooks. They will use the 16px metrics
from `pipeline/render`.

## Naming

Ids are kebab-case, object first, with no digits. Modifiers come last and only from
the closed vocabulary: plus minus x check alert off lock search edit share sync
up down left right. Forbidden words: add remove delete new close outline outlined
filled solid fill alt icon line. Variants live in folders, never in names.

## Motion

Durations: xs 120, sm 200, md 320, lg 520, xl 900 ms. Easings: linear,
ease.out / in / in-out / back-out, spring.snappy / gentle / bouncy (CSS `linear()`).
Triggers: hover, state (`.is-active`), loop (`.is-loading`), once, reveal. Every
recipe respects `prefers-reduced-motion`.
