import { defineIcon, line, part, path, transformPath } from '@castalia/dsl';
import { GRID } from './border-all.ts';

/**
 * Three line styles stacked 6.5 apart (UI units, centrelines), each across the cell grid's width (3–21): a solid
 * rule on top, three dashes in the middle (diamond's dash gap, two strokes on the centreline, so one stroke of
 * ink between dashes at every size), and a row of border-all's lattice dots (every 4.5) at the bottom.
 */
const ROWS = [5.5, 12, 18.5] as const;

/** Border-style: solid, dashed and dotted lines, the line-style picker. No solid. */
export default defineIcon({
  id: 'border-style',
  tier: 'standard',
  tags: ['line style', 'dashed', 'dotted', 'stroke', 'borders', 'format'],
  category: 'text-editing',
  parts: ({ p, s, stroke }) => {
    const { lo, hi, pitch } = GRID;
    const gap = (2 * stroke) / s(1);
    const dash = (hi - lo - 2 * gap) / 3;
    const dashes = [0, 1, 2].map((i) => lo + i * (dash + gap));
    const dots = Array.from({ length: 5 }, (_, i) => lo + i * pitch);
    const d = (cmds: string) => path(transformPath(cmds, { scale: s(1) }));
    return {
      solid: part([line(p(lo, ROWS[0]), p(hi, ROWS[0]))]),
      dashed: part([d(dashes.map((x) => `M${x} ${ROWS[1]}h${dash}`).join(''))]),
      dotted: part([d(dots.map((x) => `M${x} ${ROWS[2]}h0`).join(''))]),
    };
  },
});
