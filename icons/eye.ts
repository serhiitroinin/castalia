import { circle, defineIcon, dot, part, path } from '@castalia/dsl';

/**
 * Shared with `eye-off`. Lids are two mirrored cubics whose crests sit on the 16px grid (6.75 / 17.25)
 * and whose corners meet at about 110°, so the eye reads as a pointed almond, not an oval. The pupil
 * is a solid dot: a ring inside a flat almond crowds the lids at 16px.
 */
export const almond = { l: 3.125, rgt: 20.875, k: 7, dx: 5, pupil: 3 } as const;

/** Eye: pointed almond from two mirrored cubics, solid pupil. State: the lid blinks (pairs with `eye-off`). */
export default defineIcon({
  id: 'eye',
  tier: 'lean',
  tags: ['view', 'show', 'visible', 'see', 'preview', 'watch'],
  category: 'actions',
  solid: true,
  parts: ({ p, s, solid }) => {
    const n = (v: number): number => s(v);
    const { l, rgt, k, dx, pupil } = almond;
    const lids =
      `M${n(l)} ${n(12)}C${n(l + dx)} ${n(12 - k)} ${n(rgt - dx)} ${n(12 - k)} ${n(rgt)} ${n(12)}` +
      `C${n(rgt - dx)} ${n(12 + k)} ${n(l + dx)} ${n(12 + k)} ${n(l)} ${n(12)}Z`;
    return {
      eye: part(
        solid
          ? [path(lids, { fill: true }), circle(p(12, 12), s(pupil + 1.25), { hole: true }), dot(p(12, 12), s(pupil - 0.5))]
          : [path(lids, { fill: true }), dot(p(12, 12), s(pupil))],
        { origin: p(12, 12) },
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
