import { defineIcon, line, part, path, transformPath } from '@castalia/dsl';
import { GLASS } from './test-tube.ts';

/**
 * The beaker (UI units, centrelines): straight walls `left`–`right` from the lip down to a flat floor with soft
 * corners; the lip across the top runs out past the left wall into a spout that tips down and out.
 */
export const BEAKER = { left: 6.25, right: 19, top: 3.75, floor: 20.75, liquid: 13, foot: 3.5 } as const;

/** Beaker: a straight-sided cup with a spout at the top left, a lip and a liquid line; a scale mark from 24. No solid. */
export default defineIcon({
  id: 'beaker',
  tier: 'standard',
  tags: ['lab', 'chemistry', 'experiment', 'measure', 'science', 'cup'],
  category: 'science',
  parts: (ctx) => {
    const { p, s } = ctx;
    const T = (d: string) => path(transformPath(d, { scale: s(1) }));
    const { left, right, top, floor, liquid, foot } = BEAKER;
    const k = 0.2 * foot;
    const body =
      `M${left} ${top}V${floor - foot}C${left} ${floor - k} ${left + k} ${floor} ${left + foot} ${floor}` +
      `H${right - foot}C${right - k} ${floor} ${right} ${floor - k} ${right} ${floor - foot}V${top}`;
    // The lip: overhangs the right wall like every vessel's, and on the left bends down into the spout.
    const lip = `M${left - 2.75} ${top + 2.5}Q${left - 1.5} ${top} ${left + 0.5} ${top}H${right + GLASS.lip}`;
    return {
      beaker: part([
        T(body),
        T(lip),
        line(p(left, liquid), p(right, liquid)),
      ]),
    };
  },
});
