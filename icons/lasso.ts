import { defineIcon, dot, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';

/** The loop (UI units, centreline): an oval 18.5 × 13 about (12, 9.5), four quarter cubics, wide across the top of the canvas. */
const LOOP = 'M2.75 9.5C2.75 5.91 6.891 3 12 3C17.109 3 21.25 5.91 21.25 9.5C21.25 13.09 17.109 16 12 16C6.891 16 2.75 13.09 2.75 9.5Z';
/** The knot, on the loop at its lower left (125° round from three o'clock), where the rope comes back on itself. */
export const KNOT = [12 + 9.25 * Math.cos((125 * Math.PI) / 180), 9.5 + 6.5 * Math.sin((125 * Math.PI) / 180)] as const;
/** The tail: from the knot an S down to the lower left edge. */
const TAIL = `M${KNOT[0]} ${KNOT[1]}C5.75 17.25 8.75 18.5 6.25 21`;

/** The lasso's loop as one closed element; lasso-select dashes it. */
export const lassoLoop = ({ s }: Ctx): Element => path(transformPath(LOOP, { scale: s(1) }));

/** Lasso: the free-form selection rope, a wide oval loop with a knot at its lower left and a tail hanging from it. No solid. */
export default defineIcon({
  id: 'lasso',
  tier: 'standard',
  tags: ['lasso', 'freeform select', 'rope', 'loop', 'selection tool', 'select'],
  category: 'design',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const dr = Math.max(1.75, (stroke / s(1)) * 1.1);
    return {
      loop: part([lassoLoop(ctx)]),
      knot: part([dot(p(...KNOT), s(dr)), path(transformPath(TAIL, { scale: s(1) }))]),
    };
  },
});
