import { arc, defineIcon, line, part, polygon } from '@castalia/dsl';

/** The basket (UI units, centrelines): a tub flaring to its rim, the weave's row line and its staggered stakes. */
const TUB = { t: 10.5, b: 20.5, tl: 2.75, tr: 21.25, bl: 4.75, br: 19.25 } as const;
const ROW = 15.5;
/** Stakes: two in the upper row, one in the lower, offset like brickwork so the tub reads woven, not wire. */
const STAKES = { upper: [8.5, 15.5], lower: [12] } as const;

/**
 * Basket: a woven hamper. A tub flaring to its rim (rim corners reach 1.2, floor corners 2) under a round
 * bail handle, the wicker drawn as one row line with stakes staggered above and below it, as brickwork. Kept
 * clearly woven, apart from shopping-basket's wire carrier. Solid: the tub filled, the weave cut out of it.
 */
export default defineIcon({
  id: 'basket',
  tier: 'standard',
  solid: true,
  tags: ['wicker', 'hamper', 'picnic', 'woven', 'groceries', 'market'],
  category: 'commerce',
  parts: (ctx) => {
    const { p, s, solid } = ctx;
    const edge = (y: number): [number, number] => {
      const t = (y - TUB.t) / (TUB.b - TUB.t);
      return [TUB.tl + t * (TUB.bl - TUB.tl), TUB.tr + t * (TUB.br - TUB.tr)];
    };
    const [rl, rr] = edge(ROW);
    const weave = solid ? { knock: true } : {};
    return {
      handle: part([arc(p(12, TUB.t), s(6.5), 180, 360)], { origin: p(12, 7) }),
      tub: part(
        [
          polygon(
            [
              [...p(TUB.tl, TUB.t), s(1.2)],
              [...p(TUB.tr, TUB.t), s(1.2)],
              [...p(TUB.br, TUB.b), s(2)],
              [...p(TUB.bl, TUB.b), s(2)],
            ],
            solid ? { fill: true } : {},
          ),
          line(p(rl, ROW), p(rr, ROW), weave),
          ...STAKES.upper.map((x) => line(p(x, TUB.t), p(x, ROW), weave)),
          ...STAKES.lower.map((x) => line(p(x, ROW), p(x, TUB.b), weave)),
        ],
        { origin: p(12, 15.5) },
      ),
    };
  },
});
