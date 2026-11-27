import { defineIcon, line, part, path, transformPath } from '@castalia/dsl';
import { CAP } from './dollar.ts';

/**
 * The Indian rupee sign on the currency family's cap box (UI units, centrelines): two bars 6.5 to 17.5, on the cap
 * line and 4.5 under it (a stroke of air at 16), and the letter's bowl as one stroke: from the cap line at x 12 a
 * half circle (r 4.5) round the right, back left along its foot to 6.5, then the leg down to the baseline at 16.5.
 */
const { t, b } = CAP;
const R = 4.5;
const BOWL = `M12 ${t}A${R} ${R} 0 0 1 12 ${t + 2 * R}L6.5 ${t + 2 * R}L16.5 ${b}`;

/** Currency-rupee: the bare rupee sign. A glyph: no solid. */
export default defineIcon({
  id: 'currency-rupee',
  tier: 'standard',
  glyph: true,
  tags: ['inr', 'rupee', 'india', 'money', 'price', 'currency'],
  category: 'finance',
  parts: ({ p, s }) => ({
    sign: part([
      line(p(6.5, t), p(17.5, t)),
      line(p(6.5, t + R), p(17.5, t + R)),
      path(transformPath(BOWL, { scale: s(1) })),
    ]),
  }),
});
