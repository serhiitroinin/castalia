import { defineIcon, dot, part, path, transformPath } from '@castalia/dsl';

/**
 * The cap side on (UI units, centrelines): the crown a dome from the band's back end over to its front, set forward
 * like a cap's (the peak ahead of centre); the band runs on past the crown into the bill, which curves down.
 */
const BAND = 16;
const APEX = [11, 5.5] as const;
const CROWN = `M2.75 ${BAND}C2.75 10 6.5 ${APEX[1]} ${APEX[0]} ${APEX[1]}C15.25 ${APEX[1]} 17 10 17 ${BAND}`;
const BILL = `M2.75 ${BAND}H17C19 ${BAND} 20.75 17 21.5 18.75`;
const SEAM = `M${APEX[0]} ${APEX[1]}C13 7.5 13.75 11 13.75 ${BAND}`;

/**
 * Cap: a baseball cap side on. A domed crown on the band, the band running on into a bill that curves down to the
 * right, the button on top and, from 20px, one panel seam curving from it to the band. No solid.
 */
export default defineIcon({
  id: 'cap',
  tier: 'standard',
  tags: ['baseball cap', 'hat', 'snapback', 'visor', 'headwear', 'apparel'],
  category: 'commerce',
  parts: (ctx) => {
    const { p, s } = ctx;
    const d = (x: string) => transformPath(x, { scale: s(1) });
    return {
      crown: part([path(d(CROWN)), path(d(SEAM), { min: 20 }), dot(p(APEX[0], APEX[1] - 1.25), s(1.25))], {
        origin: p(10, BAND),
      }),
      bill: part([path(d(BILL))], { origin: p(17, BAND) }),
    };
  },
});
