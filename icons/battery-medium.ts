import { defineIcon, part } from '@castalia/dsl';
import { batteryBody, levelBars } from './battery.ts';

/** Battery medium: battery's body with two of its three level bars, filled from the left. No solid. */
export default defineIcon({
  id: 'battery-medium',
  tier: 'standard',
  tags: ['power', 'charge', 'energy', 'half', 'level', 'device'],
  category: 'devices',
  parts: (ctx) => ({
    ...batteryBody(ctx),
    level: part(levelBars(ctx, 2)),
  }),
});
