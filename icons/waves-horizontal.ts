import { defineIcon, part } from '@castalia/dsl';
import { strokeK } from './cloud.ts';
import { waveStack } from './waves.ts';

/**
 * Waves-horizontal: three parallel ripples across the live area, two waves each, on waves' helper (wave-sine's
 * curve stacked). Lower and tighter than waves: amplitude 1.25 (1 at 16), rows 5.5 apart (6 at 16, where the
 * slope would otherwise squeeze the gap under a stroke). No solid.
 */
export default defineIcon({
  id: 'waves-horizontal',
  tier: 'standard',
  tags: ['water', 'sea', 'ripple', 'frequency', 'vibration', 'swimming'],
  category: 'weather',
  solid: false,
  parts: (ctx) => {
    const is16 = strokeK(ctx) > 2;
    const step = is16 ? 6 : 5.5;
    return {
      water: part(
        [waveStack(ctx, { ys: [12 - step, 12, 12 + step], amp: is16 ? 1 : 1.25, periods: 2 })],
        { origin: ctx.p(12, 12) },
      ),
    };
  },
});
