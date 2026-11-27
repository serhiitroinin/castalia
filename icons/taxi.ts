import { defineIcon, part, polyline } from '@castalia/dsl';
import { CAR, carFront } from './police-car.ts';

/**
 * Taxi: police-car's car from the front (`carFront`) with a square roof sign standing on the roof, taller and
 * narrower than a light bar, so at 16 it reads apart from police-car's round beacon. No solid.
 */
export default defineIcon({
  id: 'taxi',
  tier: 'standard',
  tags: ['cab', 'car', 'ride', 'hire', 'vehicle', 'transport'],
  category: 'maps',
  parts: (ctx) => {
    const { p, s } = ctx;
    return {
      car: part(carFront(ctx)),
      sign: part([
        polyline([p(9.25, CAR.top), [...p(9.25, 4.25), s(1.5)], [...p(14.75, 4.25), s(1.5)], p(14.75, CAR.top)]),
      ]),
    };
  },
});
