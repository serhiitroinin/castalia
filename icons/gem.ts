import { defineIcon, line, part, polygon, polyline, type Ctx } from '@castalia/dsl';
import { is16 } from './heart-plus.ts';

/**
 * The cut stone in side view (UI units, centrelines): a flat table on top, the crown's sloping sides out to the
 * girdle (its widest line), and the pavilion running down to the culet point. Wider than tall, unlike diamond's
 * upright lozenge, with a flat top and a horizontal girdle.
 */
const GEM = {
  table: { l: 7.5, r: 16.5, y: 4 },
  girdle: { l: 2.75, r: 21.25, y: 9.25 },
  culet: { x: 12, y: 21 },
} as const;

/** Where the crown facets meet the girdle (UI x): the crown is split into a middle triangle and two kites. */
const KITE = { l: 9, r: 15 } as const;

/** The outline: table corners and girdle ends at reach 1.2 (crisp facets), the culet at 1.5. Filled in the solid. */
function stone({ p, s }: Ctx): ReturnType<typeof polygon> {
  const { table: t, girdle: g, culet: c } = GEM;
  return polygon(
    [
      [...p(t.l, t.y), s(1.2)],
      [...p(t.r, t.y), s(1.2)],
      [...p(g.r, g.y), s(1.2)],
      [...p(c.x, c.y), s(1.5)],
      [...p(g.l, g.y), s(1.2)],
    ],
    { fill: true },
  );
}

/**
 * Gem: a faceted cut gemstone. The girdle line, the crown facets (a zigzag from the table's corners down to the
 * girdle and back up through the table's middle) and, from 20 up, two pavilion facets running from the girdle
 * toward the culet. Solid: filled stone, the facet lines cut out.
 */
export default defineIcon({
  id: 'gem',
  tier: 'rich',
  tags: ['jewel', 'gemstone', 'crystal', 'precious', 'premium', 'treasure'],
  category: 'gaming',
  solid: true,
  parts: (ctx) => {
    const { p, solid } = ctx;
    const { table: t, girdle: g, culet: c } = GEM;
    const knock = { knock: solid };
    const facets = [
      line(p(g.l, g.y), p(g.r, g.y), knock),
      polyline([p(t.l, t.y), p(KITE.l, g.y), p(12, t.y), p(KITE.r, g.y), p(t.r, t.y)], knock),
    ];
    if (!is16(ctx)) {
      facets.push(
        polyline([p(KITE.l, g.y), p(c.x, c.y)], { ...knock, min: 20 }),
        polyline([p(KITE.r, g.y), p(c.x, c.y)], { ...knock, min: 20 }),
      );
    }
    return { stone: part([stone(ctx)]), facets: part(facets) };
  },
});
