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
- **corner**: every container gets the signature radius on all corners except the
  bottom-left, which is sharp with a mitre join.
- **corner-tr**: the same rule at the top-right corner. Added because the
  bottom-left is where the speech-bubble tail sits in Lucide, Feather, Phosphor and
  Material, so a sharp bottom-left can make any container read as a chat bubble at
  16px.
- **gaps**: one breathing gap per icon, at a construction-marked site, cut to the
  gap token (1.5 UI).
- **hybrid** / **hybrid-tr**: the corner rule (bottom-left / top-right) on
  containers, plus a gap only where strokes meet or cross, never on a container.

### Which vertex is the corner

The signature vertex is the container vertex furthest toward the corner: max
(y − x) for bottom-left, max (x − y) for top-right. Rounded rectangles give the
obvious corner; for a house it is the eave, for a bin the bottom-left foot.

### When a feature already holds the corner: the feature wins

Some containers carry a meaningful feature at a corner: the document dog-ear
(top-right), the chat tail (bottom-left), a folder tab, a roof apex. The author
marks those vertices with `container(shape, { keep: [...] })`.

If the vertex that holds the signature corner is a `keep` vertex, **the feature
wins**:

1. The feature keeps its authored geometry (the dog-ear stays a fold, the tail
   stays a tail).
2. No other vertex is sharpened. The signature is a *position*; moving it to
   another corner on some icons would break the one-position rule that makes it
   ownable, and a second sharp corner would compete with the feature.
3. The remaining corners still take the signature radius, so the container stays
   in family.

So `file` under `corner-tr` and `chat` under `corner` have no sharp corner; the
fold and the tail stand in for it, because they already are the odd corner in
that position. If an open container (a bin, a tray) has its opening at the
corner, the same applies: there is nothing to sharpen.

The compiler exposes this as `cornerOccupant(shape, corner)` →
`vertex | feature | opening`.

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

Amplitudes: rotate 8 / 15 / 25°, translate 0.5 / 1 / 2 units, scale 4 / 8 / 15 %
(sm / md / lg). Motion characters bundle them: `precise` (md, ease.out, sm amplitude)
and `playful` (lg, spring.bouncy, lg amplitude). A recipe that sets `character` must
use that character's duration and easing on every track; the schema check enforces it.
Bell (swing / shake), gear (turn / spin) and heart (beat / pop) ship one hover recipe
of each character so the two can be compared.
