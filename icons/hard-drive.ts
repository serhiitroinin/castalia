import { circle, defineIcon, dot, line, part, roundedRect } from '@castalia/dsl';
import { is16 } from './server.ts';

/**
 * Hard drive: the open 3.5" drive seen from above — a portrait case (the portrait keyline, so it never reads
 * as a landscape card), a large platter with its spindle, and the head arm swinging in from the lower right.
 * At 16 the spindle and screws go: the platter, arm and case carry it. Detail budget: 6 elements at 20/24.
 */
export default defineIcon({
  id: 'hard-drive',
  tier: 'standard',
  tags: ['storage', 'disk', 'hdd', 'data', 'backup', 'computer'],
  category: 'devices',
  parts: (ctx) => {
    const { p, s } = ctx;
    const small = is16(ctx);
    const g = small
      ? { l: 4, r: 20, t: 2.5, b: 21.5, reach: 4.5, c: [12, 10] as const, R: 3.5, pivot: [15.75, 17.75] as const, tip: [13.25, 12.75] as const }
      : { l: 4, r: 20, t: 2, b: 22, reach: 3.5, c: [12, 9.75] as const, R: 5.25, pivot: [16.25, 18.5] as const, tip: [13, 12] as const };
    const [cx, cy] = g.c;
    return {
      case: part([roundedRect(...p(g.l, g.t), s(g.r - g.l), s(g.b - g.t), s(g.reach))]),
      platter: part([circle(p(cx, cy), s(g.R)), ...(small ? [] : [dot(p(cx, cy))])], { origin: p(cx, cy) }),
      ...(small ? {} : { screws: part([dot(p(7.5, 18.5))]) }),
      arm: part([line(p(g.pivot[0], g.pivot[1]), p(g.tip[0], g.tip[1])), ...(small ? [] : [dot(p(g.pivot[0], g.pivot[1]))])], { origin: p(g.pivot[0], g.pivot[1]) }),
    };
  },
});
