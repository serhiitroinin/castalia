import { defineIcon, line, part, path, polyline, transformPath } from '@castalia/dsl';

/** The pot (UI units, centrelines). */
const POT = { left: 5, right: 19, rim: 10.5, base: 20.75 } as const;
/** Side handles: short grips off each wall, far enough below the lid's rim to keep their gap at 16px. */
const GRIP_Y = 15;
/**
 * The lid: a shallow dome (radius 7.28 through the rim at x 5.5 / 18.5 and its crown at y 6.5) on a rim line that
 * overhangs the walls by 1, and a short knob on the crown.
 */
const LID = 'M5.5 10.5A7.28 7.28 0 0 1 18.5 10.5';

/** Cooking pot: a wide pot with two side grips and a domed lid with a knob. No solid. */
export default defineIcon({
  id: 'cooking-pot',
  tier: 'rich',
  tags: ['pot', 'stew', 'soup', 'kitchen', 'cooking', 'recipe', 'dinner'],
  category: 'food',
  parts: ({ p, s }) => {
    const { left, right, rim, base } = POT;
    return {
      pot: part([
        polyline([[...p(left, rim), 0], [...p(left, base), s(3.5)], [...p(right, base), s(3.5)], [...p(right, rim), 0]]),
        line(p(2.75, GRIP_Y), p(left, GRIP_Y)),
        line(p(right, GRIP_Y), p(21.25, GRIP_Y)),
      ]),
      lid: part(
        [line(p(left - 1, rim), p(right + 1, rim)), path(transformPath(LID, { scale: s(1) })), line(p(12, 6.5), p(12, 4))],
        { origin: p(12, rim) },
      ),
    };
  },
});
