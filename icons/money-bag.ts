import { defineIcon, part, path, polyline, transformPath } from '@castalia/dsl';
import { DOLLAR, dollarSign } from './dollar.ts';

/**
 * The sack (UI units, centrelines): a soft body swelling from a 4.5-wide neck at 7.5 to the full live width low
 * down (3.5 to 20.5) with a flat, rounded floor at 21; the neck tied shut (the body's closing edge); and the
 * gathered top flaring above the tie to 8–16 at 3, a 16px stroke of air above it.
 */
const NECK = { l: 9.75, r: 14.25, y: 7.5 } as const;
const BODY = [
  `M${NECK.l} ${NECK.y}`,
  'C5.75 10 3.5 13.25 3.5 16.25',
  'C3.5 19.25 5.5 21 8.5 21',
  'L15.5 21',
  'C18.5 21 20.5 19.25 20.5 16.25',
  `C20.5 13.25 18.25 10 ${NECK.r} ${NECK.y}Z`,
].join('');

/**
 * The dollar sign in the sack's belly, from 24 only: 7.5 tall (three bars well apart), its bar overrunning by
 * 0.5, a stroke of air under the tie and over the floor. Smaller drawings can't hold an S there.
 */
const SIGN = { ...DOLLAR, cy: 14.5, h: 7.5, w: 5, stub: 0.5, hook: 0 } as const;

/** Money-bag: a tied sack with a dollar sign on it from 24. No solid. */
export default defineIcon({
  id: 'money-bag',
  tier: 'standard',
  tags: ['moneybag', 'sack', 'savings', 'wealth', 'funds', 'treasure'],
  category: 'finance',
  parts: (ctx) => {
    const { p, s } = ctx;
    return {
      bag: part([
        path(transformPath(BODY, { scale: s(1) })),
        polyline([p(NECK.l, NECK.y), [...p(8, 3), s(1.2)], [...p(16, 3), s(1.2)], p(NECK.r, NECK.y)]),
      ]),
      sign: part(dollarSign(ctx, SIGN).map((el) => ({ ...el, options: { ...el.options, min: 24 as const } }))),
    };
  },
});
