# Golden set (rulebook v1)

The 50 icons rulebook v1 is judged by (`goldenIds` in `tokens.ts`). Every one ships
UI (24) and Display (48) outlines on the locked `chamfer-leaf-tr` signature
(chamfer + leaf, 2026-11-24; the notes below were first made on `corner-tr`); solids and
motion are listed per icon. Gallery: `pnpm golden` →
`pipeline/render/.out/golden/index.html` (self-contained: light/dark, 16–48px
ramp, product mockups, reference strip, density table, motion demos, solid toggle).

**Ratio** is raster ink coverage at 48px divided by the median of Lucide, Phosphor,
Tabler and Iconoir for the same concept (target band 0.88–1.15, rule 6 in
README.md). Set median 0.94. Review: three visual passes against the reference
strip at 16, 24 and 48px, in light and dark.

| id | ratio | solid | motion (trigger) |
| --- | --- | --- | --- |
| home | 0.96 | yes | hop (hover) |
| search | 0.94 | yes | scan (hover) |
| bell | 0.92 | yes | swing (hover), shake (hover) |
| chat | 1.13 | yes | — |
| mail | 0.90 | yes | arrive (state) |
| user | 0.89 | yes | select (state) |
| calendar | 0.93 | yes | flip (hover) |
| clock | 0.96 | yes | spin (loop) |
| folder | 0.84 | yes | open (state) |
| file | 1.00 | yes | — |
| image | 0.92 | yes | — |
| bookmark | 0.91 | yes | save (state) |
| heart | 0.94 | yes | beat (hover), pop (hover), like (state) |
| star | 0.90 | yes | favourite (state) |
| gear | 0.95 | yes | turn (hover), spin (hover), busy (loop) |
| globe | 1.07 | — | spin (hover) |
| map-pin | 0.92 | yes | nudge (hover) |
| phone | 0.87 | yes | ring (state) |
| credit-card | 0.90 | yes | — |
| chart-bar | 0.85 | — | reveal (reveal) |
| lock | 1.00 | yes | unlock (state) |
| lock-open | 0.95 | yes | release (state) |
| eye | 0.97 | yes | blink (state) |
| eye-off | 0.78 | — | pop (state) |
| cloud | 0.88 | yes | sync (state) |
| cloud-up | 0.99 | — | sync (loop) |
| download | 1.01 | — | nudge (hover) |
| link | 0.96 | — | connect (state) |
| trash | 1.03 | yes | lift (hover) |
| copy | 0.89 | yes | nudge (hover) |
| pencil | 0.89 | yes | wiggle (hover) |
| share | 1.01 | — | nudge (hover) |
| filter | 0.88 | yes | wiggle (hover) |
| sliders-horizontal | 1.02 | — | slide (hover) |
| external-link | 0.91 | — | nudge (hover) |
| log-out | 0.91 | — | nudge (hover) |
| refresh | 0.78 | — | spin (loop) |
| play | 0.95 | yes | pop (state) |
| pause | 1.07 | yes | pop (state) |
| x | 0.98 | — | turn (state) |
| check | 1.00 | — | tick (state) |
| plus | 0.90 | — | turn (state) |
| minus | 0.90 | — | pop (state) |
| chevron-right | 0.97 | — | nudge (hover) |
| arrow-right | 0.88 | — | nudge (hover) |
| menu | 1.13 | — | close (state) |
| dots | 1.05 | — | pulse (loop) |
| info | 1.02 | yes | draw (reveal) |
| triangle-alert | 0.91 | yes | draw (reveal) |
| sparkles | 0.94 | yes | twinkle (loop) |

## Signature on open forms

Icons without a container carry the open-form signature (README.md, "Open
forms"): the top-right stroke terminal is cut at 45° (the slant) or the
top-right joint is mitred. The chamfer + leaf character changed the drawing,
not the picks: every pick below is the same as under `corner-tr`. Picks were
checked at 16, 24 and 48px in UI, solid and Display.

Overrides (each in the icon's construction):

- **arrow-right, log-out, chevron-right**: `signature` at the arrowhead tip.
  The auto pick ties the head's top terminal with the tip and takes the top
  one; a squared barb reads as a nick, a mitred tip reads as a point.
- **external-link**: `signature` at the arrow's corner tip. The tip is hidden
  by the shaft that ends there, so the auto pick fell to the head's left end.
- **heart**: `signature` at the point. The auto pick was the notch between the
  lobes, which reads as a crease.
- **pencil**: `signature` at the tip, and the tip's `r.detail` fillet dropped so
  the tip is a joint. The auto pick was a back corner of the barrel.

Geometry moved so the mitre stays inside the live area (2..22):

- **eye, eye-off**: almond corners at x 3 / 21 (were 2.875 / 21.125). The
  mitred right corner reached 22.05.
- **map-pin**: point at y 20.75 (was 21.125). The mitred point reached 22.27.

Slant slid back to stay in the live area: **x** and **search** (the far corner of
the cut would pass 22; the cut moves in along the stroke by under hw). **user**
keeps a square end: its pick is the end of a curve, and the slant needs a
straight end.

Kept as picked: bell (body flare), cloud and cloud-up (lobe cusp), phone (inner
earpiece corner), sparkles (small sparkle's right tip), user (body's right end),
search (handle end), clock (minute hand top), info and triangle-alert (stem top),
check, x, plus, minus, menu, sliders-horizontal, link, refresh (top-right ends).

No signature: dots and globe (circles only), gear, star, play, pause and filter
(every corner rounded on purpose), and the solids of clock, info and
triangle-alert (a disc or rounded triangle with knockouts).

## Chamfer + leaf on containers

The chamfer cuts the top-right at 45°, legs 3 UI; the leaf rounds the
bottom-left at 4.5 UI. Where they read and where they don't, at UI:

- **folder, mail, calendar, credit-card, image, lock, copy**: chamfer 3 and leaf
  4.5 as designed.
- **file**: the dog-ear holds the top-right (no chamfer); leaf 4.5.
- **bookmark**: chamfer at the top-right; no leaf, the bottom-left is the ribbon
  notch (a feature).
- **chat**: chamfer at the top-right; the leaf is clamped to 1.875 by the short
  edge next to the tail, so it barely differs from the other corners.
- **home**: the chamfer sits on the eave, which is not a right angle, so the cut
  is not at 45° to the walls (it runs from the roof slope to the wall). The leaf
  is clamped to 2.25 by the short edge to the door opening, so it is not visible.
- **download, log-out**: open trays; the chamfer legs clamp to 1.125 and 1.875
  on the short top edges; the leaf reads (3.75, 4.5).
- **filter**: a funnel container now; the chamfer clamps to 1.5 on the short
  top-right side and there is no square bottom-left to leaf.
- **arrow-right, pencil**: open forms with a mitred joint (arrowhead tip,
  pencil tip); unchanged by the character.
- **check**: the top-right end is slanted; the stroke is diagonal, so the face
  is vertical.

## Solids skipped on purpose

- **eye-off**: the slash is a knockout through the outline; a filled eye would
  need a second knockout and loses the pupil.
- **download, share, cloud-up, log-out, external-link**: arrows gain nothing
  from a fill; a filled tray or cloud makes the arrow the counter and it blurs at 16px.
- **globe, sliders-horizontal**: meridian or track holes are too busy to read solid.
- **chart-bar**: the bars are already the ink.
- **link, x, check, plus, minus, chevrons, arrow, menu, dots**: strokes only;
  there is no area to fill.

## Least confident

- **eye-off (0.78)**: the knockout slash erases most of the pupil, so it reads
  light next to references that keep a full pupil.
- **refresh (0.78)**: one arc with one head where the references draw two. Kept so
  the `spin` loop stays a clean rotation; a second arc would double the density.
- **folder (0.84), chart-bar (0.85)**: lighter than references that add a flap
  line or fill the bars. Raised from 0.76 each; going further changes the metaphor.
- **phone (0.87)**: the handset curve can read as a banana at 16px.
- **lock (solid)**: the keyhole is about one pixel wide at 16px.
- **menu, chat (1.13)**: at the top of the band; three full-width bars and a
  closed bubble are simply heavy concepts.
