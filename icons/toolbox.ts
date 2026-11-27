import { defineIcon, line, part, polygon, polyline } from '@castalia/dsl';

/** The box (UI units, centrelines): landscape, lid seam a third of the way down. */
const BOX = { l: 2.75, r: 21.25, t: 8, b: 20.25, seam: 12.5, reach: 3.5 } as const;

/**
 * Toolbox: a landscape box (corner reach 3.5) with a bar handle on top, the lid seam across it and two latches
 * that cross the seam. The latches tell it from a briefcase. No solid.
 */
export default defineIcon({
  id: 'toolbox',
  tier: 'standard',
  tags: ['tools', 'toolkit', 'repair', 'kit', 'maintenance', 'workshop'],
  category: 'tools',
  parts: ({ p, s }) => {
    const { l, r, t, b, seam, reach } = BOX;
    return {
      box: part([
        polygon([[...p(l, t), s(reach)], [...p(r, t), s(reach)], [...p(r, b), s(reach)], [...p(l, b), s(reach)]]),
        polyline([p(8.5, t), [...p(8.5, 3.25), s(1.5)], [...p(15.5, 3.25), s(1.5)], p(15.5, t)]),
        line(p(l, seam), p(r, seam)),
        line(p(7.5, seam - 1), p(7.5, seam + 2)),
        line(p(16.5, seam - 1), p(16.5, seam + 2)),
      ]),
    };
  },
});
