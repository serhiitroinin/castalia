import { container, defineIcon, polygon, polyline } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * House: a plain pentagon, no chimney, so the right eave is the signature corner (the roof apex
 * stays round). The door is a wide notch in the floor line: the outline turns up into the door and
 * back down, so there is no T-junction at the floor and the door keeps a clear 3-pixel counter at
 * 16px. Walls, floor and door jambs sit on the 16px pixel grid. Solid: one silhouette, door notched.
 */
export default defineIcon({
  id: 'home',
  tier: 'standard',
  tags: ['house', 'start', 'main'],
  category: 'navigation',
  solid: true,
  parts: ({ p, r, solid }) => {
    const [wl, wr, eave, apex, floor] = [3.75, 20.25, 10.5, 3, 20.25];
    const [dl, dr, dt] = [8.25, 15.75, 14.25];
    const roof: [number, number, number][] = [
      [...p(wl, eave), r.inner],
      [...p(12, apex), r.inner],
      [...p(wr, eave), r.inner],
    ];
    if (solid) {
      return {
        house: container(
          polygon(
            [
              ...roof,
              [...p(wr, floor), r.inner],
              [...p(dr, floor), r.detail],
              [...p(dr, dt), r.detail],
              [...p(dl, dt), r.detail],
              [...p(dl, floor), r.detail],
              [...p(wl, floor), r.inner],
            ],
            { fill: true },
          ),
          { keep: [1, 4, 5, 6, 7] },
        ),
      };
    }
    return {
      house: container(polyline([p(dl, floor), [...p(wl, floor), r.inner], ...roof, [...p(wr, floor), r.inner], p(dr, floor)]), { keep: [3] }),
      door: polyline([p(dl, floor), [...p(dl, dt), r.detail], [...p(dr, dt), r.detail], p(dr, floor)]),
    };
  },
  motion: { recipes: [nudge('house', [0, -1], 'hover', 'hop')] },
});
