import { defineIcon, part, path, transformPath } from '@castalia/dsl';
import { is16 } from './server.ts';

/** The bean (UI units), drawn level about (12, 12) and turned so it runs bottom left to top right. */
const RX = 9.75;
const RY = 6.5;
const K = 0.5523;

/** A level oval about (12, 12) from four cubics. */
const OVAL =
  `M${12 - RX} 12C${12 - RX} ${12 - RY * K} ${12 - RX * K} ${12 - RY} 12 ${12 - RY}` +
  `C${12 + RX * K} ${12 - RY} ${12 + RX} ${12 - RY * K} ${12 + RX} 12` +
  `C${12 + RX} ${12 + RY * K} ${12 + RX * K} ${12 + RY} 12 ${12 + RY}` +
  `C${12 - RX * K} ${12 + RY} ${12 - RX} ${12 + RY * K} ${12 - RX} 12Z`;

/** The seam: an S down the long axis, `e` from the centre each way. */
const seam = (e: number): string => `M${12 - e} 12C${12 - e / 3} 9.5 ${12 + e / 3} 14.5 ${12 + e} 12`;

/**
 * Bean: a coffee bean, an oval at 45° split along its length by an S-shaped seam (not egg's upright oval, not
 * avocado's pear with a round pit). The seam is shorter at 16px so its ends stay a stroke clear of the rim. No solid.
 */
export default defineIcon({
  id: 'bean',
  tier: 'standard',
  tags: ['coffee bean', 'legume', 'soy', 'seed', 'food', 'roast'],
  category: 'food',
  parts: (ctx) => {
    const T = (d: string): string => transformPath(d, { rotate: -45, scale: ctx.s(1) });
    return {
      bean: part([path(T(OVAL)), path(T(seam(is16(ctx) ? 4.75 : 6)))], { origin: ctx.p(12, 12) }),
    };
  },
});
