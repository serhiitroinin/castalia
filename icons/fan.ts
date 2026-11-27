import { circle, defineIcon, line, part, path, transformPath, type Vec } from '@castalia/dsl';
import { turn } from './_motion.ts';

/** The fan head's hub (UI units) and its blade reach. */
const HUB: Vec = [12, 10.25];
const HUB_R = 2;

/**
 * One blade (UI units), authored pointing up from the hub and swept clockwise: it leaves the hub rim, bellies out to
 * the left, sweeps over a broad tip about 7.5 from the hub centre and trails back in on the right, like a propeller.
 */
const BLADE = (() => {
  const [x, y] = HUB;
  const q = (dx: number, dy: number) => `${x + dx} ${y + dy}`;
  return `M${q(-0.7, -1.9)}C${q(-2.75, -4)} ${q(-3, -7.25)} ${q(-0.25, -7.6)}C${q(2.5, -7.9)} ${q(5, -6.5)} ${q(4.6, -4.6)}C${q(4.25, -3.2)} ${q(2, -2.6)} ${q(0.7, -1.9)}Z`;
})();

/**
 * Fan: a desk fan, three swept blades round a hub, on a pole down to a flat foot. The pole leaves the hub between the
 * two lower blades. No solid. Motion: the blades turn a third on hover.
 */
export default defineIcon({
  id: 'fan',
  tier: 'standard',
  tags: ['desk fan', 'cooling', 'air', 'ventilation', 'breeze', 'blower'],
  category: 'home',
  parts: ({ p, s }) => ({
    blades: part(
      [
        circle(p(...HUB), s(HUB_R)),
        path([0, 120, 240].map((rotate) => transformPath(BLADE, { scale: s(1), rotate, about: HUB })).join('')),
      ],
      { origin: p(...HUB) },
    ),
    stand: part([line(p(12, HUB[1] + HUB_R), p(12, 21.25)), line(p(8, 21.25), p(16, 21.25))]),
  }),
  motion: { recipes: [turn('blades', 120, 'hover', 'spin')] },
});
