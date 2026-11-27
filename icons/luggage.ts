import { defineIcon, line, part, polyline, roundedRect } from '@castalia/dsl';

/**
 * The suitcase (UI units, centrelines): an upright case (reach 3.5), the carry handle on top, two short feet
 * for the wheels, and two straps down the front, each a stroke of air from the walls and each other at 16.
 */
const CASE = { l: 5.25, r: 18.75, t: 6.75, b: 19.25, handle: [9.5, 14.5], handleTop: 2.75, feet: [9.75, 14.25], straps: [9.75, 14.25] } as const;

/**
 * Luggage: an upright rolling suitcase with a carry handle, two feet and two straps down the front. Portrait,
 * so it stays apart from briefcase-medical's landscape case. No solid.
 */
export default defineIcon({
  id: 'luggage',
  tier: 'rich',
  tags: ['suitcase', 'baggage', 'travel', 'trip', 'carry-on', 'airport'],
  category: 'maps',
  parts: ({ p, s }) => {
    const { l, r, t, b, handle, handleTop, feet, straps } = CASE;
    const [h1, h2] = handle;
    return {
      case: part([
        roundedRect(...p(l, t), s(r - l), s(b - t), s(3.5)),
        ...straps.map((x) => line(p(x, t + 4), p(x, b - 4))),
        ...feet.map((x) => line(p(x, b), p(x, 21.25))),
      ]),
      handle: part([polyline([p(h1, t), [...p(h1, handleTop), s(1.2)], [...p(h2, handleTop), s(1.2)], p(h2, t)])]),
    };
  },
});
