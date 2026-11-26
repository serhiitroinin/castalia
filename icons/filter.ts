import { defineIcon, part, polygon } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * Funnel: an 18-wide mouth narrowing to a spout with a soft rounded tip (reach 1.5 at the spout
 * corners, 2 at the mouth). The spout is 4 wide at 20 and 24 and 4.5 at 16, so its inner gap stays
 * ≥ the stroke and the spout reads as a tube, not a bar. Solid: filled.
 */
export default defineIcon({
  id: 'filter',
  tier: 'lean',
  tags: ['funnel', 'refine', 'narrow', 'criteria', 'sort', 'filtering'],
  category: 'actions',
  solid: true,
  parts: ({ p, s, stroke }) => {
    const w = stroke / s(1) > 2 ? 2.25 : 2; // half the spout width
    return {
      funnel: part(
        [
          polygon(
            [
              [...p(3, 4), s(2)],
              [...p(21, 4), s(2)],
              [...p(12 + w, 13), s(1.5)],
              [...p(12 + w, 20.5), s(1.5)],
              [...p(12 - w, 20.5), s(1.5)],
              [...p(12 - w, 13), s(1.5)],
            ],
            { fill: true },
          ),
        ],
        { origin: p(12, 12) },
      ),
    };
  },
  motion: { recipes: [nudge('funnel', [0, 1], 'hover', 'sift')] },
});
