import { container, defineIcon, polygon, polyline } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * House: a plain pentagon, no chimney, so the right eave is the signature corner. The roof apex is
 * the house's own feature, so it takes the tight detail radius and reads as a crisp peak. The eaves
 * sit at 8.25, so the roof is a shallow cap over tall walls (a house, not an arrow), and the left
 * eave is kept on the detail radius so it stays crisp at 16px next to the chamfered right eave.
 * The door is a notch in the floor line: the outline turns up into the door and back down, so there
 * is no T-junction at the floor. Its jambs (9.75 / 14.25) are narrower than the wall bays, and its
 * top stays low on 15.75 so it reads as a door under a solid wall; a door as tall as 14.25 with
 * these jambs turns into a near-copy of phosphor's house.
 * Walls, floor and jambs all sit on the 16px pixel grid. Solid: one silhouette, door notched.
 */
export default defineIcon({
  id: 'home',
  tier: 'standard',
  tags: ['house', 'start', 'main'],
  category: 'navigation',
  solid: true,
  parts: ({ p, r, solid }) => {
    const [wl, wr, eave, apex, floor] = [3.75, 20.25, 8.25, 3, 20.25];
    const [dl, dr, dt] = [9.75, 14.25, 15.75];
    const roof: [number, number, number][] = [
      [...p(wl, eave), r.detail],
      [...p(12, apex), r.detail],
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
          { keep: [0, 1, 4, 5, 6, 7] },
        ),
      };
    }
    return {
      house: container(polyline([p(dl, floor), [...p(wl, floor), r.inner], ...roof, [...p(wr, floor), r.inner], p(dr, floor)]), { keep: [2, 3] }),
      door: polyline([p(dl, floor), [...p(dl, dt), r.detail], [...p(dr, dt), r.detail], p(dr, floor)]),
    };
  },
  motion: { recipes: [nudge('house', [0, -1], 'hover', 'hop')] },
});
