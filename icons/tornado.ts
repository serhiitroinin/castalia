import { defineIcon, part, path, transformPath } from '@castalia/dsl';
import { n, strokeK } from './cloud.ts';

/**
 * Tornado: a funnel of shallow sagging bands, each shorter than the one above and drifting left and right so the
 * column twists down to a short tail. Five bands on a 4.5 rhythm from 20 (four at 16, where the rhythm opens to 6
 * so the sag keeps a stroke clear). One path (inside the detail budget). No solid.
 */
export default defineIcon({
  id: 'tornado',
  tier: 'standard',
  tags: ['weather', 'twister', 'storm', 'cyclone', 'whirlwind', 'vortex'],
  category: 'weather',
  solid: false,
  parts: (ctx) => {
    const k = strokeK(ctx);
    const top = 2 + k / 2 + 0.5;
    // [x0, x1] per band, top to bottom: the funnel narrows and drifts right, then back left for the tail.
    const rows: [number, number][] =
      k > 2
        ? [[2.75, 21.25], [6, 19], [8.25, 16], [9.25, 14]]
        : [[2.75, 21.25], [5.5, 18.75], [8, 17.5], [9.5, 15], [9.5, 13.5]];
    const step = (22 - k / 2 - top) / (rows.length - 1);
    const sag = 0.75;
    const d = rows
      .map(([x0, x1], i) => {
        const y = top + i * step - sag / 2;
        return `M${n(x0)} ${n(y)}Q${n((x0 + x1) / 2)} ${n(y + 2 * sag)} ${n(x1)} ${n(y)}`;
      })
      .join('');
    return { funnel: part([path(transformPath(d, { scale: ctx.s(1) }))], { origin: ctx.p(12, 12) }) };
  },
});
