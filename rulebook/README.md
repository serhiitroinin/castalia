# Castalia rulebook v1

`tokens.ts` holds every number the DSL, compiler, linter and motion generators may
use. Change a token here, not in an icon. v1 is locked: the signature is
`chamfer-leaf-tr` (`signature.selected`, the chamfer + leaf character), and the 50 icons in `goldenIds` are the set the
rules are judged by (notes in [golden.md](golden.md); gallery: `pnpm golden`).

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

Keylines (circle 20, square 18.25, portrait 15.25×20, landscape 18.25×15.25 at UI)
measure **ink**, not centreline. Square and portrait sizes are snapped so their
strokes land on the 16px pixel grid (rule 1). A stroke centreline sits half a stroke inside its keyline.
The linter checks ink extents, including mitre tips.

## Tiers

Element budget (UI / Display): lean 4 / 6, standard 7 / 10, rich 9 / 14.
Display may add detail and hairlines (rich only). It never changes the metaphor.

## Signature

**Locked: `chamfer-leaf-tr` (character: chamfer + leaf, 2026-11-24).** It builds
on the `corner-tr` position rule below and gives each corner a character:

- **Chamfer, top-right.** The container's top-right corner is cut by a straight
  45° chamfer instead of a sharp point. Its legs are `radii.outer ×
  character.chamfer` (3 UI, 4.8 Display), clamped to half of each adjacent edge
  so a short side never folds. The two new vertices are mitred joins.
- **Leaf, bottom-left.** The container's bottom-left corner takes `radii.outer ×
  character.leaf` (4.5 UI, 7.2 Display), a visibly softer round than the other
  corners. It follows the same occupant rules as the chamfer: a bottom-left
  that is a `keep` feature (the bookmark tail) or an opening gets no leaf, and a
  mitred vertex is never rounded. The occupant is found again after the chamfer
  inserts its vertex. Like every radius, the leaf is clamped by its adjacent
  edges, so it reads only where the bottom-left has room.
- **Other corners** keep the outer radius (3 UI).
- **Open forms** (no container) cut their top-right stroke terminal at 45°
  (the *slant*, see Open forms); a top-right *joint* stays a mitred point.
- **Round forms** are unchanged: a circle or fully rounded body is not cut, and
  the slant goes on an inner element (the clock hand, the stem of an `i`, the
  magnifier handle) or the icon has none.

The `feature wins` rule below holds as before: if a feature holds the top-right
(dog-ear, bookmark notch, folder tab, chat tail, roof apex) there is no chamfer.
The bake-off variants below, and the single traits (`chamfer-tr`, `leaf-tr`,
`gaps-tr`, `tight-tr`), stay in the compiler for comparison only.

### Bake-off variants

- **control**: no signature.
- **corner**: every container gets the signature radius on all corners except the
  bottom-left, which is sharp with a mitre join.
- **corner-tr**: the same rule at the top-right corner (the pre-character
  baseline: a sharp mitred corner and squared terminals). Added because the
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

So `file` under `corner-tr` (and `chamfer-leaf-tr`) and `chat` under `corner` have no sharp corner; the
fold and the tail stand in for it, because they already are the odd corner in
that position. If an open container (a bin, a tray) has its opening at the
corner, the same applies: there is nothing to sharpen.

The compiler exposes this as `cornerOccupant(shape, corner)` →
`vertex | feature | opening`.

### Open forms: icons without a container

An icon with no container (an arrow, a check, a cross, a cloud outline) has no
corner to sharpen, so the signature moves to its strokes: **the stroke terminal
furthest toward the top-right is cut at 45° (the slant), or the joint there is
mitred; everything else stays round.** (Under the plain `corner-tr` variant the
terminal is squared instead.)
Icons with a container use the container rule above and nothing else. The goal
is that every icon shows exactly one sharp feature, in the top-right where it
has one, unless it opts out.

**Candidates.** Base strokes at the full stroke weight only. Dots, badges and
hairlines never carry it.

- A *terminal* is either end of an open subpath.
- A *joint* is a point where the stroke turns by 20° or more. Fillets and
  arc-to-line tangencies are smooth, so a vertex rounded with `r.detail` or
  `r.inner` is not a joint.

**Measure.** Each candidate scores (x − y) in UI units (Display coordinates are
divided by the grid scale, so the same icon picks the same feature at 24 and 48).
In words: walk a 45° line in from the top-right corner of the 24 grid; the first
candidate it touches wins.

```
  (x − y) grows this way  ↗
  ┌────────────────────┐
  │        13.5,5.25 ● │  arrow head top  : 13.5 − 5.25  = 8.25
  │                  ◆ │  arrow tip (joint): 19.5 − 11.25 = 8.25
  │ ●──────────────◆   │  shaft start      : 4.5 − 11.25  = −6.75
  │                    │
  └────────────────────┘
```

**Margin and tie-break.** Every candidate within **0.5 UI** of the best score
ties. A tie goes to the top-most point (smallest y), then the right-most
(largest x), then a terminal over a joint, then construction order. So the
arrow above picks the head's top terminal by default (both score 8.25; y 5.25 is
higher). `arrow-right` overrides that to the tip, see below.

**Hidden ends.** A candidate that touches another stroke (its distance to
another centreline is under the two half-widths plus 0.05 UI, or it sits inside
a dot or the badge knockout) is skipped: a square cap buried in a junction
cannot be seen. External-link's tip and the arrowhead tips are hidden this way,
which is why they need an override.

**What gets drawn.** The compiler adds one short overlay path right after the
element, so the change stays local and follows any user `stroke-width`:

- slant (the locked character): SVG has no slanted cap, so the last
  L = min(stroke, length / 2) of the stroke is trimmed off the element and
  redrawn as its own stub with `stroke-linecap="square"`, clipped by
  `clip-path` to a half-plane whose edge is the 45° end face. The face is the
  square cap's face turned 45° toward the top-right, through its midpoint (hw
  past the endpoint), so the stroke keeps its optical length. The stub ends at
  that midpoint and its square cap reaches the face at any stroke width, so a
  consumer's `stroke-width` gets the same 45° cut, never a stale fill. The
  trimmed element's round cap sits under the stub, hidden for any width up to
  2·(L + hw) (7 UI). The clip lives in one `<defs>` line after the root, with a
  deterministic id `castalia-<icon>[-display][-solid]-cut`. Motion origins and
  path lengths count the trimmed stretch, so a slant does not move them.
  The far corner of the cut reaches hw further than a square cap; if it would
  leave the live area, the whole cut slides back along the stroke (at most hw,
  `x` and `search` do), and past that the end falls back to a square cap.
  A curved end also falls back to a square cap.
- terminal (`corner-tr`): the last L of the stroke, drawn with
  `stroke-linecap="square"`. A square cap is a butt cap extended by hw, the
  same reach as the round cap it covers, so the stroke keeps its optical length
  (the butt-cap compensation). At UI that is L = 1.75 and a reach of 0.875 past
  the endpoint.
- joint: L either side of the joint with `stroke-linecap="butt"
  stroke-linejoin="miter"`. The mitre tip sits hw / sin(θ/2) out along the
  bisector (θ is the interior angle). Under the SVG mitre limit of 4 (θ above
  about 29°) the tip is real ink; sharper joints bevel.

The slant's corners, the square-cap corners and the mitre tip count as ink for
the live-area lint (2..22 UI, 4..44 Display), so a cut end or a mitre can never
poke out of the live area. If it would, move the geometry in (as `eye` and
`map-pin` do) or opt out.

**Overrides** (element option `signature`, see packages/dsl):

- `signature: 'here'` puts the signature on this element: its own best
  candidate by the same measure, hidden ones included.
- `signature: p(x, y)` puts it on this element's terminal or joint nearest that
  point. Use it for points that carry meaning: an arrowhead tip, the heart's
  point, the pencil's tip.
- `signature: 'none'` on an element, or `part(..., { signature: 'none' })` on a
  part, removes it from the pool. If nothing is left the icon has no signature.

**Circles and fully rounded forms.** A circle or a closed curve has no terminal
and no joint. In a circle-only icon the signature moves to an inner element's
top-right terminal (`clock`: the minute hand's top; `info`, `triangle-alert`:
the mark's stem top; `search`: the handle's outer end). If there is no such
element (`dots`, `globe`), or every corner is rounded on purpose (`gear`,
`star`, `play`, `pause`, `filter`), the icon carries no signature. That is
deliberate: a rounded star or play button with one mitred tip reads as a defect,
not a family mark.

**Solid.** The same rule runs on the solid geometry: the sharp feature is the
outer corner or terminal of the silhouette (`heart` and `map-pin` points, the
`pencil` tip, the `eye` corner). Strokes cut as holes into a fill are not base
strokes, so a solid disc with a knockout (`clock`, `info`) has none.

**Display.** Same rule, same picks: scores are in UI units and the stub length,
slant and mitre follow the Display stroke; chamfer legs and the leaf scale with
the Display radii.

`CompiledIcon.mark` reports the result: `{ kind: corner | feature | opening |
terminal | joint, part, at, source: auto | override }`, or `null`.

## Optical rules

The stroke stays 1.75 (UI) / 2.5 (Display). Optical correction moves geometry,
never weight.

1. **Pixel grid.** At 16px one pixel is 1.5 units, so an axis-aligned 1.75 stroke
   is crisp only when its centreline sits on 0.75 + 1.5k (… 3.75, 5.25, 11.25,
   12.75, … 20.25). Keylines, container edges and bars snap there
   (`optical.pixelGrid`).
2. **Overshoot and bleed.** Round shapes marked `overshoot` grow ×1.04 and may
   enter the padding by up to 0.375 (×scale at Display, `optical.bleed`); round and
   pointed ink reads smaller than flat ink of the same extent. Lint's
   `live-area` check allows the bleed only on `overshoot` elements.
3. **A lone vertical stem sits on 11.25 at UI sizes**, not 12: on 12 it smears into
   two grey pixel columns (the download and cloud-up stems, the info and alert
   marks, the lock keyhole). Display keeps 12. Symmetric pairs (x, check) stay
   centred.
4. **Gear at 16px:** six wide trapezoid teeth (outer 9.25, root 6.5, hub 2.5).
   Eight teeth fill in at 16px; six keep one clear pixel between teeth.
5. **Solid holes are the visible counter.** A `hole` on a filled element is
   authored at the size it should *appear*. The compiler fills outer + holes
   even-odd and strokes only the outer contour, so the stroke's half-width never
   closes a counter (the info dot, lock keyhole and mail flap used to vanish).
6. **Ink density.** Two measures, both on geometric or raster ink coverage:
   - *In-set* (lint `ink-density`, warning): each icon against the median of its 6
     golden neighbours of closest footprint, band 0.5–1.7. Wide on purpose: a check
     and a globe share a footprint but not a structure, so it only flags 2× outliers.
   - *Reference* (golden gallery): raster coverage at 48px against the median of
     Lucide, Phosphor, Tabler and Iconoir for the same concept. Target 0.88–1.15.
     Phase 3a moved the set median from 0.92 to 0.94 and the minimum from 0.72 to
     0.78: folder 0.76→0.84, chart-bar 0.76→0.85, star 0.81→0.90, lock-open
     0.83→0.95, refresh 0.72→0.78. Five icons remain below the band; see golden.md.
7. **Motion character:** `precise` is the default and ships; `playful` is opt-in.
   Shared recipe builders live in `icons/_motion.ts`; the loader skips
   `_`-prefixed modules, so helpers never register as icons.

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
(sm / md / lg). Motion characters bundle them: `precise` (md, ease.out, sm amplitude,
the default) and `playful` (lg, spring.bouncy, lg amplitude). A recipe that sets `character` must
use that character's duration and easing on every track; the schema check enforces it.
Bell (swing / shake), gear (turn / spin) and heart (beat / pop) ship one hover recipe
of each character so the two can be compared.
