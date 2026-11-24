import { circle, defineIcon, dot, part, path } from '@castalia/dsl';

/**
 * Shared with `eye-off`. Lids are two mirrored cubics (k 7) whose crests land on the 16px rows 6.75
 * and 17.25 (crest = cy ∓ 0.75k, cy 12), with corners on the pixel columns 3.75 / 20.25: the almond
 * is symmetric about the canvas centre, so it sits optically centred. Short handles (dx 3.5) keep
 * the corners pointed and the lids on the pixel grid. No wing: at 16px it read as a stray spur, so
 * the outer corner itself is the house corner (signature pinned there, mitred), the same as
 * `eye-off`. The pupil is a solid dot (a ring crowds the lids at 16px) at the centre, r 2.625 (3.5 px
 * at 16px), small enough to leave a clear white ring inside the lids. Solid: the same dot inside a
 * one-pixel ring cut out of the filled almond (hole r 4.125).
 */
export const almond = { l: 3.75, rgt: 20.25, cy: 12, k: 7, dx: 3.5, pupil: 2.625, px: 12 } as const;

/** Eye: pointed almond from two mirrored cubics, mitred outer corner, solid pupil. State: the lid blinks (pairs with `eye-off`). */
export default defineIcon({
  id: 'eye',
  tier: 'lean',
  tags: ['view', 'show', 'visible', 'see', 'preview', 'watch'],
  category: 'actions',
  solid: true,
  parts: ({ p, s, solid }) => {
    const n = (v: number): number => s(v);
    const { l, rgt, cy, k, dx, pupil, px } = almond;
    const lids =
      `M${n(l)} ${n(cy)}C${n(l + dx)} ${n(cy - k)} ${n(rgt - dx)} ${n(cy - k)} ${n(rgt)} ${n(cy)}` +
      `C${n(rgt - dx)} ${n(cy + k)} ${n(l + dx)} ${n(cy + k)} ${n(l)} ${n(cy)}Z`;
    const lidPath = path(lids, { fill: true, signature: p(rgt, cy) });
    return {
      eye: part(
        solid
          ? [lidPath, circle(p(px, cy), s(pupil + 1.5), { hole: true }), dot(p(px, cy), s(pupil))]
          : [lidPath, dot(p(px, cy), s(pupil))],
        { origin: p(px, cy) },
      ),
    };
  },
  motion: {
    recipes: [
      {
        name: 'blink',
        trigger: 'state',
        tracks: [
          {
            part: 'eye',
            property: 'scale',
            duration: 'sm',
            easing: 'ease.in-out',
            keyframes: [
              { at: 0, value: 1 },
              { at: 0.5, value: 0.85 },
              { at: 1, value: 1 },
            ],
          },
        ],
      },
    ],
  },
});
