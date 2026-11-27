import { defineIcon, part } from '@castalia/dsl';
import { smallBolt } from './ev-station.ts';
import { scooterFrame } from './scooter.ts';
import { twoWheels } from './bicycle.ts';

/**
 * Scooter-electric: scooter's kick scooter (`scooterFrame`, same wheels) with ev-station's small bolt in the open
 * space above the deck, behind the column. No solid.
 */
export default defineIcon({
  id: 'scooter-electric',
  tier: 'standard',
  tags: ['e-scooter', 'electric', 'kick scooter', 'battery', 'ride', 'micromobility'],
  category: 'transport',
  parts: (ctx) => ({
    frame: part(scooterFrame(ctx)),
    wheels: part(twoWheels(ctx)),
    bolt: part([smallBolt(ctx, [7, 7])]),
  }),
});
