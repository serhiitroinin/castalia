import { defineIcon, part, path, roundedRect, transformPath } from '@castalia/dsl';

/** The toilet, side-on (UI units, centrelines): the seat at `seat`, the cistern above its back, the pan's foot. */
const WC = { seat: 11.5, floor: 21.25, front: 3.75, back: 17.5, foot: 10, tank: { l: 14.5, r: 20.5, t: 2.75 } } as const;

/**
 * Toilet: side-on, facing left. The pan is one outline, a flat seat line out to a rounded bowl front that curves back
 * into a pedestal standing on the floor; the cistern sits on the back of the seat. No solid.
 */
export default defineIcon({
  id: 'toilet',
  tier: 'rich',
  tags: ['wc', 'restroom', 'lavatory', 'bathroom', 'washroom', 'loo'],
  category: 'home',
  parts: ({ p, s }) => {
    const { seat, floor, front, back, foot, tank } = WC;
    const bowl = `M${front} ${seat}H${back}V${floor}H${foot}V${floor - 2.75}C${front + 2.25} ${floor - 2.75} ${front} ${seat + 4.5} ${front} ${seat}Z`;
    return {
      tank: part([roundedRect(...p(tank.l, tank.t), s(tank.r - tank.l), s(seat - tank.t), s(2))]),
      bowl: part([path(transformPath(bowl, { scale: s(1) }))]),
    };
  },
});
