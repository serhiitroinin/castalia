import { defineIcon, geometry as G, line, part, path } from '@castalia/dsl';
import { is16 } from './server.ts';

/**
 * Hard hat: a dome over a full-width brim, side on. The dome rises from the brim at 4.25 and 19.75 to a crown
 * at y 6.25; down its middle runs the raised ridge, two ribs a counter apart (a full stroke at 16) that stop
 * halfway down the dome. The brim is the one straight line, the full live width. No solid.
 */
export default defineIcon({
  id: 'hard-hat',
  tier: 'standard',
  tags: ['helmet', 'safety', 'construction', 'builder', 'worker', 'protection'],
  category: 'devices',
  parts: (ctx) => {
    const { p } = ctx;
    const f = (n: number) => G.fmt(n);
    const brimY = is16(ctx) ? 18.375 : 18.25;
    const top = is16(ctx) ? 6.375 : 6.25;
    const [a, b] = [p(4.25, brimY), p(19.75, brimY)];
    const [c1, c2, m, c3, c4] = [p(4.25, 9.5), p(7.25, top), p(12, top), p(16.75, top), p(19.75, 9.5)];
    const dome = path(
      `M${f(a[0])} ${f(a[1])}C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(m[0])} ${f(m[1])}` +
        `C${f(c3[0])} ${f(c3[1])} ${f(c4[0])} ${f(c4[1])} ${f(b[0])} ${f(b[1])}`,
    );
    const dx = is16(ctx) ? 2.25 : 2;
    const ribEnd = is16(ctx) ? 11.625 : 11.25;
    return {
      dome: part([dome]),
      ridge: part([line(p(12 - dx, top + 0.4), p(12 - dx, ribEnd)), line(p(12 + dx, top + 0.4), p(12 + dx, ribEnd))]),
      brim: part([line(p(2.75, brimY), p(21.25, brimY))]),
    };
  },
});
