import { defineIcon, line, part, polygon, polyline } from '@castalia/dsl';

/** The bar (UI units, centrelines): 13 wide, its top end out of the wrapper. */
const BAR = { left: 5.5, right: 18.5, top: 2.75 } as const;
/** The wrapper: 1.5 wider than the bar each side, torn open on a diagonal rising to the right. */
const WRAP = { left: 4, right: 20, bottom: 21.25, tearL: 17, tearR: 12.5 } as const;
const COL = 12;
const ROW = 8;

/** y of the tear at x. */
const tear = (x: number): number => WRAP.tearL + ((WRAP.tearR - WRAP.tearL) * (x - WRAP.left)) / (WRAP.right - WRAP.left);

/**
 * Chocolate: a bar half out of its wrapper. The wrapper, a little wider than the bar, is peeled back on a diagonal;
 * above it the bar shows its squares (one column line, one row line). No solid.
 */
export default defineIcon({
  id: 'chocolate',
  tier: 'standard',
  tags: ['chocolate bar', 'cocoa', 'candy', 'sweet', 'dessert', 'snack'],
  category: 'food',
  parts: ({ p, s }) => {
    const { left, right, top } = BAR;
    return {
      bar: part([
        polyline([[...p(left, tear(left)), 0], [...p(left, top), s(3.5)], [...p(right, top), s(3.5)], [...p(right, tear(right)), 0]]),
        line(p(COL, top), p(COL, tear(COL))),
        line(p(left, ROW), p(right, ROW)),
      ]),
      wrapper: part([
        polygon([
          [...p(WRAP.left, WRAP.tearL), s(1.2)],
          [...p(WRAP.right, WRAP.tearR), s(1.2)],
          [...p(WRAP.right, WRAP.bottom), s(3.5)],
          [...p(WRAP.left, WRAP.bottom), s(3.5)],
        ]),
      ]),
    };
  },
});
