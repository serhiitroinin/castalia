import { defineIcon, line, part, path, transformPath } from '@castalia/dsl';

/**
 * The acorn (UI units, centrelines): a domed cap wider than the nut, flat underneath at y 11; the nut hanging
 * below it, full at the sides and easing to a soft point at (12, 21.25); a short stalk on the cap's crown.
 */
const CAP = 'M3.5 11C3.5 7.5 7.25 5.25 12 5.25C16.75 5.25 20.5 7.5 20.5 11Z';
const NUT = 'M5.75 11C5.75 15.75 8.5 19.75 11.25 21C11.75 21.25 12.25 21.25 12.75 21C15.5 19.75 18.25 15.75 18.25 11';

/** Nut: an acorn, a domed cap with a stalk over a nut tapering to a soft point. No solid. */
export default defineIcon({
  id: 'nut',
  tier: 'standard',
  tags: ['acorn', 'hazelnut', 'oak', 'autumn', 'allergy', 'seed'],
  category: 'food',
  parts: ({ p, s }) => {
    const T = (d: string): string => transformPath(d, { scale: s(1) });
    return {
      nut: part([path(T(NUT))]),
      cap: part([path(T(CAP)), line(p(12, 5.25), p(13, 2.75))], { origin: p(12, 11) }),
    };
  },
});
