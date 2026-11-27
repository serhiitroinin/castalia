import { defineIcon, line, part } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { cornersPart, is16 } from './scan.ts';

/**
 * Scan-line: scan's brackets with the scanning beam swept right across the frame, edge to edge (3–21, the
 * brackets' own outer lines; 2.5–21.5 at 16), so the beam, not the frame, is what reads. No solid. Motion: the
 * beam sweeps down and back on hover.
 */
export default defineIcon({
  id: 'scan-bar',
  tier: 'standard',
  tags: ['scanner', 'scanning', 'beam', 'line', 'barcode', 'read'],
  category: 'security',
  parts: (ctx) => {
    const [l, r] = is16(ctx) ? [2.5, 21.5] : [3, 21];
    return {
      corners: cornersPart(ctx),
      line: part([line(ctx.p(l, 12), ctx.p(r, 12))], { origin: ctx.p(12, 12) }),
    };
  },
  motion: { recipes: [nudge('line', [0, 1], 'hover', 'sweep')] },
});
