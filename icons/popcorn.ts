import { defineIcon, line, part, path, polygon, transformPath } from '@castalia/dsl';
import { is16 } from './server.ts';

/** The tub (UI units, centrelines): wide at the rim (y 10.75), tapering to the base. */
const RIM = 10.75;
const BASE = 21.25;
const TUB = { topL: 4.75, topR: 19.25, botL: 6.5, botR: 17.5 } as const;
/**
 * The popped corn heaped above the rim: three puffs, arcs meeting in downward cusps, the middle one highest
 * (top at about y 2.95).
 */
const PUFFS = `M${TUB.topL} ${RIM}A3.25 3.25 0 0 1 8.75 6.25A3.5 3.5 0 0 1 15.25 6.25A3.25 3.25 0 0 1 ${TUB.topR} ${RIM}`;

/**
 * Popcorn: a striped tub tapering to its base with puffs of popcorn heaped above the rim. Two stripes, one at 16px
 * where the tub's base is too narrow for two. No solid.
 */
export default defineIcon({
  id: 'popcorn',
  tier: 'standard',
  tags: ['movies', 'cinema', 'snack', 'theater', 'film', 'salted'],
  category: 'food',
  parts: (ctx) => {
    const { p, s } = ctx;
    const stripes: [number, number][] = is16(ctx) ? [[12, 12]] : [[9.5, 10], [14.5, 14]];
    return {
      tub: part(
        [
          polygon([
            [...p(TUB.topL, RIM), s(1.2)],
            [...p(TUB.topR, RIM), s(1.2)],
            [...p(TUB.botR, BASE), s(1.5)],
            [...p(TUB.botL, BASE), s(1.5)],
          ]),
          ...stripes.map(([t, b]) => line(p(t, RIM), p(b, BASE))),
        ],
        { origin: p(12, BASE) },
      ),
      puffs: part([path(transformPath(PUFFS, { scale: s(1) }))], { origin: p(12, RIM) }),
    };
  },
});
