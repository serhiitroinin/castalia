import { defineIcon, part } from '@castalia/dsl';
import { CAR, carFront } from './police-car.ts';

/**
 * Car-front: police-car's car from the front (`carFront`: roof and pillars, windscreen line, body, tyres; headlights
 * from 24) with nothing on the roof, lifted so the low, wide body sits in the middle of the canvas. No solid.
 */
export default defineIcon({
  id: 'car-front',
  tier: 'rich',
  tags: ['automobile', 'vehicle', 'drive', 'auto', 'front view', 'sedan'],
  category: 'transport',
  parts: (ctx) => ({ car: part(carFront(ctx, CAR.top - 5.75)) }),
});
