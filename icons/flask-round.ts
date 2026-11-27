import { defineIcon, line, part, path, transformPath } from '@castalia/dsl';
import { lipD } from './test-tube.ts';

/**
 * The round-bottom flask (UI units, centrelines): a bulb of radius `r` at (12, `cy`) and a long straight neck
 * `neck` wide rising from it to the lip. The liquid line is a chord across the bulb's lower half.
 */
export const ROUND = { neck: 4.5, top: 3.25, cy: 14.25, r: 6.75, liquid: 16.25 } as const;

/** Flask, round: a round bulb on a long neck, with a lip and a liquid line. No solid. */
export default defineIcon({
  id: 'flask-round',
  tier: 'rich',
  tags: ['round flask', 'lab', 'chemistry', 'experiment', 'science', 'potion'],
  category: 'science',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { neck, top, cy, r, liquid } = ROUND;
    const n = neck / 2;
    const join = cy - Math.sqrt(r * r - n * n);
    const lx = Math.sqrt(r * r - (liquid - cy) ** 2);
    const body = `M${12 - n} ${top}V${join}A${r} ${r} 0 1 0 ${12 + n} ${join}V${top}`;
    return {
      flask: part([
        path(transformPath(body, { scale: s(1) })),
        path(transformPath(lipD(12, top, n), { scale: s(1) })),
        line(p(12 - lx, liquid), p(12 + lx, liquid)),
      ]),
    };
  },
});
