import { defineIcon, dot, line, part, roundedRect } from '@castalia/dsl';
import { is16, strokeK } from './home.ts';
import { APPLIANCE, cabinet } from './washing-machine.ts';

/**
 * Oven: washing-machine's cabinet with three knobs across the top and a wide glass door below. From 20px a control
 * strip line separates the knobs from the door. At 16 the strip goes and the window steps in to two strokes from
 * the walls. No solid.
 */
export default defineIcon({
  id: 'oven',
  tier: 'rich',
  tags: ['stove', 'cooker', 'bake', 'kitchen', 'roast', 'appliance'],
  category: 'home',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { l, r, t, b } = APPLIANCE;
    const small = is16(ctx);
    const strip = t + 5.5;
    const knobY = small ? 6.5 : (t + strip) / 2;
    const g = Math.max(3, 2 * strokeK(ctx) + 0.3);
    const win = small ? { l: l + g, r: r - g, t: 11, b: b - g } : { l: l + g, r: r - g, t: strip + g, b: b - g };
    return {
      cabinet: part([cabinet(ctx), line(p(l, strip), p(r, strip), { min: 20 })]),
      knobs: part([8, 12, 16].map((x) => dot(p(x, knobY)))),
      window: part([roundedRect(...p(win.l, win.t), s(win.r - win.l), s(win.b - win.t), s(1.5))]),
    };
  },
});
