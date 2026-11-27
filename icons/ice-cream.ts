import { arc, defineIcon, part, path, polyline, transformPath } from '@castalia/dsl';

/**
 * The scoop (UI units, centrelines): a dome of radius 6.75 about (12, 9.5), cut flat at y 11.5 where it sits on the
 * cone, its lip overhanging the cone's mouth on both sides. The cone: two sides from the mouth (7.25 / 16.75) down
 * to a soft point at (12, 21.25).
 */
const SCOOP_C = [12, 9.5] as const;
const SCOOP_R = 6.75;
const LIP = 11.5;
const half = Math.sqrt(SCOOP_R ** 2 - (LIP - SCOOP_C[1]) ** 2);
const SCOOP = `M${12 - half} ${LIP}A${SCOOP_R} ${SCOOP_R} 0 1 1 ${12 + half} ${LIP}Z`;

/**
 * Ice-cream: a cone holding one round scoop, the scoop's flat underside overhanging the cone; the house highlight
 * on the scoop from 24px. No solid.
 */
export default defineIcon({
  id: 'ice-cream',
  tier: 'standard',
  tags: ['cone', 'gelato', 'dessert', 'scoop', 'frozen', 'summer'],
  category: 'food',
  parts: ({ p, s }) => ({
    scoop: part([
      path(transformPath(SCOOP, { scale: s(1) })),
      arc(p(...SCOOP_C), s(SCOOP_R - 3), 205, 255, { min: 24 }),
    ]),
    cone: part([polyline([[...p(7.25, LIP), 0], [...p(12, 21.25), s(2)], [...p(16.75, LIP), 0]])]),
  }),
});
