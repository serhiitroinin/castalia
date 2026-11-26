import { defineIcon, part } from '@castalia/dsl';
import { batteryBody, levelBars } from './battery.ts';

/** Battery low: battery's body with only the leftmost level bar. No solid. */
export default defineIcon({
  id: 'battery-low',
  tier: 'standard',
  tags: ['power', 'charge', 'energy', 'low', 'level', 'warning'],
  category: 'devices',
  parts: (ctx) => ({
    ...batteryBody(ctx),
    level: part(levelBars(ctx, 1)),
  }),
});
