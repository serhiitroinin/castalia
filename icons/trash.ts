import { defineIcon, line, part, polygon, polyline } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * Lid and handle heights per size. The handle's gap to the lid stays ≥ the stroke: 24 sits the lid
 * high (a deep can), 20 and 16 lower it as the stroke grows.
 */
const heights = (stroke: number) =>
  stroke > 2 ? { lid: 6.75, handle: 2.25 } : stroke > 1.6 ? { lid: 6.25, handle: 2.5 } : { lid: 5.5, handle: 2.5 };

/**
 * Bin: a full-width lid with a squircle handle (reach 1.5) over a can that tapers 2 units each side
 * into full squircle bottom corners (reach 5; 1 unit and reach 3.5 at 16). Two slats from 20px (at 16 they crowd the walls).
 * Solid: the can closes under the lid and fills, slats cut out; lid and handle stay drawn.
 */
export default defineIcon({
  id: 'trash',
  tier: 'standard',
  tags: ['delete', 'bin', 'garbage', 'remove', 'discard', 'waste'],
  category: 'actions',
  solid: true,
  parts: ({ p, s, r, solid, stroke }) => {
    const { lid, handle } = heights(stroke / s(1));
    // 16: a gentler taper and smaller bottom reach, so the can doesn't round into a cup.
    const [t, b, k] = lid === 6.75 ? [5.5, 6.5, s(3.5)] : [5, 7, r.outer];
    const can = [p(t, lid), [...p(b, 20.75), k], [...p(24 - b, 20.75), k], p(24 - t, lid)] as const;
    return {
      lid: part(
        [
          line(p(3.5, lid), p(20.5, lid)),
          polyline([p(9, lid), [...p(9, handle), s(1.5)], [...p(15, handle), s(1.5)], p(15, lid)]),
        ],
        { origin: p(12, lid) },
      ),
      can: part([
        solid ? polygon([...can], { fill: true }) : polyline([...can]),
        line(p(10, 10.5), p(10, 16.5), { knock: true, min: 20 }),
        line(p(14, 10.5), p(14, 16.5), { knock: true, min: 20 }),
      ]),
    };
  },
  motion: { recipes: [nudge('lid', [0, -1], 'hover', 'lift')] },
});
