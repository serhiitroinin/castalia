import { defineIcon, elementGeometry, geometry as G, line, part, path, type Vec } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { heartOutline } from './heart-plus.ts';

/** Extra clearance (UI units) between the heart and the slash, beyond the gap rule, so the cut ends read as deliberate. */
const CLEAR_EXTRA = 0.6;

/**
 * Heart-off: the off-slash (top left to bottom right, x = y, as repeat-off) drawn over the heart, with the
 * heart cut back on both sides of it (camera's `clearOf` idea: slash half stroke + gap + heart half stroke,
 * plus a little). Two pieces remain: the right lobe with the notch, and the left flank. At 16 and 20 the
 * notch sits inside the clearance and is lost. The highlight lies on the slash and is dropped. Solid: each
 * piece closes along its cut and fills.
 */
export default defineIcon({
  id: 'heart-off',
  tier: 'standard',
  tags: ['unlike', 'unfavourite', 'remove favourite', 'disabled', 'love', 'slash'],
  category: 'status',
  solid: true,
  parts: (ctx) => {
    const { grid, stroke, solid, p, s } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const gap = Math.max(grid.badge.gap, stroke);
    const off = (q: Vec): number => Math.abs(q[0] - q[1]) / Math.SQRT2;
    const near = (q: Vec): boolean => off(q) < gap + stroke + s(CLEAR_EXTRA);
    const [sp] = elementGeometry(heartOutline(ctx), grid);
    const pieces = G.removeIntervals(sp!, G.insideIntervals(sp!, near)).filter((x) => G.subpathLength(x) > 2 * stroke);
    const heart = solid
      ? pieces.map((x) => path(`${G.subpathToD(x)}Z`, { fill: true }))
      : [path(G.subpathsToD(pieces))];
    return {
      heart: part(heart, { origin: p(12, 12) }),
      slash: part([line([a, a], [b, b])]),
    };
  },
  motion: { recipes: [drawOn(['slash'], 'state', 'off')] },
});
