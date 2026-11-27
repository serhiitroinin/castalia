import { defineIcon, line, part, path, transformPath } from '@castalia/dsl';

/**
 * The barrel (UI units, centrelines): flat heads at y 3 and 21, 10 wide, and staves that bow out to 16 wide at
 * the middle. Each side is an arc of a radius-15 circle, so the hoops end exactly on it.
 */
const R = 15;
const TOP = 3;
const BOTTOM = 21;
const HOOPS = [7.75, 16.25] as const;
/** Half-width of the staves at height y. */
const half = (y: number): number => Math.sqrt(R * R - (y - 12) ** 2) - (R - 8);

/**
 * Barrel: a keg side on, bulging staves between flat heads, and two hoops a third of the way in from each
 * head. No solid.
 */
export default defineIcon({
  id: 'barrel',
  tier: 'standard',
  tags: ['keg', 'cask', 'wine', 'beer', 'whiskey', 'oak', 'storage'],
  category: 'food',
  parts: ({ p, s }) => {
    const e = half(TOP);
    const d = `M${12 - e} ${TOP}H${12 + e}A${R} ${R} 0 0 1 ${12 + e} ${BOTTOM}H${12 - e}A${R} ${R} 0 0 1 ${12 - e} ${TOP}Z`;
    return {
      barrel: part([
        path(transformPath(d, { scale: s(1) })),
        ...HOOPS.map((y) => line(p(12 - half(y), y), p(12 + half(y), y))),
      ]),
    };
  },
});
