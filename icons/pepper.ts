import { defineIcon, part, path, transformPath } from '@castalia/dsl';

/**
 * The chili (UI units, centrelines): a pod hanging from its calyx at the top right, its back swelling out to the
 * right and sweeping down and round to a tip that curls up at the lower left; the top edge dips in the middle where
 * the stalk leaves, so the calyx reads as a cap, not a cut end.
 */
const POD =
  'M10.5 8.5C10.5 14.75 7.5 18.25 3 19.25C4.5 20.75 7 21.25 9.5 20.75C15.5 19.25 19 13.5 18.5 8.5' +
  'C17 7 15.5 7 14.5 7.75C13.5 7 12 7 10.5 8.5Z';
const STALK = 'M14.5 7.75C14.5 5.25 15.25 3.75 17 2.75';

/** Pepper: a chili pepper, a curved pod hanging from a capped top with a crooked stalk. No solid. */
export default defineIcon({
  id: 'pepper',
  tier: 'standard',
  tags: ['chili', 'chilli', 'spicy', 'hot', 'paprika', 'vegetable'],
  category: 'food',
  parts: ({ p, s }) => {
    const T = (d: string): string => transformPath(d, { scale: s(1) });
    return {
      pod: part([path(T(POD))], { origin: p(14.5, 7.75) }),
      stalk: part([path(T(STALK))], { origin: p(14.5, 7.75) }),
    };
  },
});
