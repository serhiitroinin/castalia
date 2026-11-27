import { circle, defineIcon, part, path, roundedRect } from '@castalia/dsl';

/**
 * The quadcopter from above (UI units, centrelines): a small square body about the centre (half side `body`), four
 * rotors of radius `rotor` about the corners (`at` from the centre each way), short arms on the diagonals from the
 * body's corners to the rotor rims.
 */
export const DRONE = { body: 2.5, rotor: 3, at: 6.25 } as const;

/** Drone: a quadcopter from above: a square body, four short arms, four rotor rings. No solid. */
export default defineIcon({
  id: 'drone',
  tier: 'standard',
  tags: ['quadcopter', 'uav', 'aerial', 'flying', 'remote control', 'camera drone'],
  category: 'transport',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { body, rotor, at } = DRONE;
    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ] as const;
    const rim = at - rotor / Math.SQRT2;
    const P = (x: number, y: number): string => p(x, y).map((v) => +v.toFixed(4)).join(' ');
    const arms = corners.map(([x, y]) => `M${P(12 + x * body, 12 + y * body)}L${P(12 + x * rim, 12 + y * rim)}`).join('');
    return {
      body: part([roundedRect(...p(12 - body, 12 - body), s(2 * body), s(2 * body), s(1.5)), path(arms)]),
      rotors: part(corners.map(([x, y]) => circle(p(12 + x * at, 12 + y * at), s(rotor)))),
    };
  },
});
