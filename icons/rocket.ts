import { circle, defineIcon, dot, part, path, transformPath, type Vec } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * The rocket, drawn upright (UI units, centrelines) and turned 45° about the centre so it climbs to the upper
 * right. The body: a soft ogive nose at y 2.25, straight sides at x 7.5 / 16.5 down to a flat tail at 16.5 with small
 * rounded corners. A round window r 1.75 high on the axis (at 16 a dot, as a ring closes up against the sides). Two swept fins off the lower sides, and a teardrop flame
 * under the tail. Turned, it spans about 2.5–21.5 on the diagonal.
 */
const TURN = 45;
const BODY = 'M12 2.25C15.25 4.25 16.5 7.75 16.5 11V15Q16.5 16.5 15 16.5H9Q7.5 16.5 7.5 15V11C7.5 7.75 8.75 4.25 12 2.25Z';
const FINS = [
  'M7.5 11.25L5.25 13.5Q4.75 14 4.75 14.75V18L7.5 15.75',
  'M16.5 11.25L18.75 13.5Q19.25 14 19.25 14.75V18L16.5 15.75',
] as const;
const FLAME = 'M10 16.5C10 18.75 12 20.75 12 20.75C12 20.75 14 18.75 14 16.5';
const WINDOW = { c: [12, 9.75] as Vec, r: 1.75 } as const;

/** A point of the upright drawing, turned into place (UI units). */
const turned = ([x, y]: Vec): Vec => {
  const a = (TURN * Math.PI) / 180;
  const [dx, dy] = [x - 12, y - 12];
  return [12 + dx * Math.cos(a) - dy * Math.sin(a), 12 + dx * Math.sin(a) + dy * Math.cos(a)];
};

/**
 * Rocket: a finned rocket climbing to the upper right, window on its nose, a flame at its tail. Solid: the body
 * fills, the window cut out; fins and flame stay drawn. Hover: it lifts along its heading.
 */
export default defineIcon({
  id: 'rocket',
  tier: 'rich',
  tags: ['launch', 'startup', 'spaceship', 'deploy', 'boost', 'release'],
  category: 'transport',
  solid: true,
  parts: ({ p, s, stroke }) => {
    const small = stroke / s(1) > 2;
    const T = (d: string, options = {}) => path(transformPath(d, { scale: s(1), rotate: TURN }), options);
    return {
      rocket: part([
        T(BODY, { fill: true }),
        // 16: the ring would close against the sides; a dot a little lower, where the body is wider.
        small ? dot(p(...turned([12, 10.75])), undefined, { knock: true }) : circle(p(...turned(WINDOW.c)), s(WINDOW.r), { knock: true }),
        ...FINS.map((d) => T(d)),
        T(FLAME),
      ]),
    };
  },
  motion: { recipes: [nudge('rocket', [Math.SQRT1_2, -Math.SQRT1_2])] },
});
