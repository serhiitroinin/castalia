import { defineIcon, line, part, path, transformPath } from '@castalia/dsl';
import { CAP } from './dollar.ts';

/**
 * The pound sign as one stroke on the currency family's cap box (UI units, centrelines): a hook (radius 3.75, its
 * top on the cap line) turning down into the stem at x 9, the stem sweeping left at its foot into the base, and the
 * base running right to 18. A crossbar at 13.25, 6.25 to 13, crosses the stem just under the middle.
 */
const { t, b } = CAP;
const HOOK = 3.75;
const STEM = 9;
const SIGN = [
  `M${STEM + 2 * HOOK - 0.5} ${t + HOOK + 1.75}`,
  `A${HOOK} ${HOOK} 0 1 0 ${STEM} ${t + HOOK}`,
  `L${STEM} ${b - 3}`,
  `C${STEM} ${b - 1.25} ${STEM - 1} ${b} ${STEM - 2.75} ${b}`,
  `L18 ${b}`,
].join('');

/** Currency-pound: the bare pound sterling sign. A glyph: no solid. */
export default defineIcon({
  id: 'currency-pound',
  tier: 'standard',
  glyph: true,
  tags: ['gbp', 'sterling', 'pound', 'money', 'uk', 'currency'],
  category: 'finance',
  parts: ({ p, s }) => ({
    sign: part([path(transformPath(SIGN, { scale: s(1) })), line(p(6.25, 13.25), p(13, 13.25))]),
  }),
});
