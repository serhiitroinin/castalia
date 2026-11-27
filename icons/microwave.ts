import { defineIcon, dot, part, roundedRect } from '@castalia/dsl';
import { strokeK } from './home.ts';
import { cabinet, type Box } from './washing-machine.ts';

/** The microwave cabinet: a landscape box across the live area (UI units, centrelines). */
export const MICROWAVE: Box = { l: 2.75, r: 21.25, t: 4.75, b: 19.25 };

/**
 * Microwave: a landscape cabinet with the door window on the left (two strokes in from the walls, reach 1.5) and a
 * column of buttons on the right (three dots, two at 16). Solid: the cabinet fills, window and buttons cut out.
 */
export default defineIcon({
  id: 'microwave',
  tier: 'rich',
  tags: ['oven', 'kitchen', 'appliance', 'heat', 'reheat', 'defrost'],
  category: 'home',
  solid: true,
  parts: (ctx) => {
    const { p, s } = ctx;
    const { l, t, b, r } = MICROWAVE;
    const g = Math.max(3, 2 * strokeK(ctx) + 0.25);
    const wr = 14.25;
    const bx = (wr + r) / 2;
    const ys = g > 4 ? [9.5, 14.5] : [8.5, 12, 15.5];
    return {
      cabinet: part([cabinet(ctx, MICROWAVE, { fill: true })]),
      window: part([roundedRect(...p(l + g, t + g), s(wr - l - g), s(b - t - 2 * g), s(1.5), { knock: true })]),
      buttons: part(ys.map((y) => dot(p(bx, y), undefined, { knock: true }))),
    };
  },
});
