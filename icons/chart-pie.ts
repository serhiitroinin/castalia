import { defineIcon, part, path, type Ctx } from '@castalia/dsl';
import { pop } from './_motion.ts';

/** Pie radius (UI units). */
const R = 8;

/**
 * An exploded pie: a three-quarter disc and its missing quarter pulled out up and to the right. The wedge moves
 * two strokes along each axis, so its straight edges sit one stroke of clear ink from the disc's at every size
 * (4.5 at 16). The pair is centred as a whole, so the disc sits a little low and left.
 */
function pie({ p, s, stroke }: Ctx) {
  const g = (2 * stroke) / s(1);
  const [cx, cy] = [12 - g / 2, 12 + g / 2];
  const [wx, wy] = [cx + g, cy - g];
  const r = s(R);
  const f = (n: number) => +n.toFixed(3);
  const pt = (x: number, y: number) => p(x, y).map(f).join(' ');
  return {
    body: path(`M${pt(cx, cy)}L${pt(cx, cy - R)}A${r} ${r} 0 1 0 ${pt(cx + R, cy)}Z`, { fill: true }),
    slice: path(`M${pt(wx, wy)}L${pt(wx, wy - R)}A${r} ${r} 0 0 1 ${pt(wx + R, wy)}Z`, { fill: true }),
    origin: p(wx, wy),
  };
}

/** Pie chart: a disc with one quarter pulled out. Solid: both pieces fill. */
export default defineIcon({
  id: 'chart-pie',
  tier: 'standard',
  tags: ['pie chart', 'pie', 'share', 'proportion', 'analytics', 'data'],
  category: 'data-charts',
  solid: true,
  parts: (ctx) => {
    const { body, slice, origin } = pie(ctx);
    return { body: part([body]), slice: part([slice], { origin }) };
  },
  motion: { recipes: [pop(['slice'], 'reveal', 'rise')] },
});
