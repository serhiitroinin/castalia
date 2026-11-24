import { circle, defineIcon, dot, part, path } from '@castalia/dsl';

/**
 * Shared with `eye-off`. Lids are two mirrored cubics (k 8) whose crests land on the 16px rows 5.25
 * and 17.25 (crest = cy ∓ 0.75k, cy 11.25), so the eye is open, not a squint, and its corners stay
 * pointed: an almond, not an oval. The house corner is a short wing: the lower lid runs on past the
 * outer corner, up and to the right along its own tangent, and ends square, like a flick of
 * eyeliner kept just long enough to show its squared end (the signature is pinned to it: the wing
 * is too short to clear the corner by the hidden-end test). The almond sits on the pixel column
 * 11.25 (corners 3.25 / 19.25) so the wing fits in the live area. The pupil is a solid dot (a ring
 * crowds the lids at 16px) at the centre, r 2.25: exactly three pixels square at 16px. Solid: the
 * same dot inside a one-pixel ring cut on the 16px grid (hole r 3.75).
 */
export const almond = { l: 3.25, rgt: 19.25, cy: 11.25, k: 8, dx: 4.75, pupil: 2.25, px: 11.25, wing: 0.25 } as const;

/** The wing: from the outer corner along the lower lid's tangent, `wing` of its control vector. */
export function wingPath(s: (n: number) => number): string {
  const { rgt, cy, k, dx, wing } = almond;
  return `M${s(rgt)} ${s(cy)}L${s(rgt + dx * wing)} ${s(cy - k * wing)}`;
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
    const { l, rgt, cy, k, dx, pupil, px } = almond;
    const lids =
      `M${n(l)} ${n(cy)}C${n(l + dx)} ${n(cy - k)} ${n(rgt - dx)} ${n(cy - k)} ${n(rgt)} ${n(cy)}` +
      `C${n(rgt - dx)} ${n(cy + k)} ${n(l + dx)} ${n(cy + k)} ${n(l)} ${n(cy)}Z`;
    const wing = path(wingPath(s), { signature: 'here' });
    return {
      eye: part(
        solid
          ? [path(lids, { fill: true }), wing, circle(p(px, cy), s(pupil + 1.5), { hole: true }), dot(p(px, cy), s(pupil))]
          : [path(lids, { fill: true }), wing, dot(p(px, cy), s(pupil))],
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
