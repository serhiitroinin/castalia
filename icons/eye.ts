import { circle, defineIcon, dot, part, path } from '@castalia/dsl';

/**
 * Shared with `eye-off`. Lids are two mirrored cubics (crests on the 16px grid) whose corners meet
 * at about 110°, so the eye reads as a pointed almond, not an oval. The house corner is a wing: the
 * lower lid runs on past the outer corner, up and to the right along its own tangent, and ends
 * square, like a flick of eyeliner. The almond sits left of centre so the wing fits in the live
 * area; the pupil (a solid dot: a ring crowds the lids at 16px) sits at the almond's centre.
 */
export const almond = { l: 3.375, rgt: 19.25, k: 6.75, dx: 4.75, pupil: 2.5, px: 11.25, wing: 0.3 } as const;

/** The wing: from the outer corner along the lower lid's tangent, `wing` of its control vector. */
export function wingPath(s: (n: number) => number): string {
  const { rgt, k, dx, wing } = almond;
  return `M${s(rgt)} ${s(12)}L${s(rgt + dx * wing)} ${s(12 - k * wing)}`;
}

/** Eye: pointed almond from two mirrored cubics with a wing, solid pupil. State: the lid blinks (pairs with `eye-off`). */
export default defineIcon({
  id: 'eye',
  tier: 'lean',
  tags: ['view', 'show', 'visible', 'see', 'preview', 'watch'],
  category: 'actions',
  solid: true,
  parts: ({ p, s, solid }) => {
    const n = (v: number): number => s(v);
    const { l, rgt, k, dx, pupil, px } = almond;
    const lids =
      `M${n(l)} ${n(12)}C${n(l + dx)} ${n(12 - k)} ${n(rgt - dx)} ${n(12 - k)} ${n(rgt)} ${n(12)}` +
      `C${n(rgt - dx)} ${n(12 + k)} ${n(l + dx)} ${n(12 + k)} ${n(l)} ${n(12)}Z`;
    const wing = path(wingPath(s));
    return {
      eye: part(
        solid
          ? [path(lids, { fill: true }), wing, circle(p(px, 12), s(pupil + 1.25), { hole: true }), dot(p(px, 12), s(pupil - 0.5))]
          : [path(lids, { fill: true }), wing, dot(p(px, 12), s(pupil))],
        { origin: p(px, 12) },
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
