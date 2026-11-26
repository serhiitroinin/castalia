import { defineIcon } from '@castalia/dsl';
import { batteryBody } from './battery.ts';

/** Battery empty: battery's body and nub with no level bars. No solid. */
export default defineIcon({
  id: 'battery-empty',
  tier: 'standard',
  tags: ['power', 'charge', 'energy', 'dead', 'drained', 'device'],
  category: 'devices',
  parts: (ctx) => batteryBody(ctx),
});
