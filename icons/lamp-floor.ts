import { defineIcon, line, part } from '@castalia/dsl';
import { wiggle } from './_motion.ts';
import { shade, type Shade } from './lamp.ts';

/** The floor lamp's shade: lamp's shade, smaller and at the top of the canvas. */
const SHADE: Shade = { top: 2.75, bottom: 8.5, wt: 6, wb: 11 };

/** Floor lamp: lamp's shade on a tall pole down to the floor, standing on a flat foot. No solid. */
export default defineIcon({
  id: 'lamp-floor',
  tier: 'rich',
  tags: ['floor lamp', 'standing lamp', 'light', 'lighting', 'living room', 'furniture'],
  category: 'home',
  parts: (ctx) => {
    const { p } = ctx;
    return {
      shade: part([shade(ctx, SHADE)], { origin: p(12, SHADE.bottom) }),
      stand: part([line(p(12, SHADE.bottom), p(12, 21.25)), line(p(8, 21.25), p(16, 21.25))]),
    };
  },
  motion: { recipes: [wiggle('shade')] },
});
