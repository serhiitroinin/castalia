import { defineIcon, dot, line, part } from '@castalia/dsl';
import { markArm } from './circle-plus.ts';

/**
 * ".*" (UI units, centrelines): square-asterisk's six-armed asterisk (arms markArm + 0.5) high on the right,
 * centred (14.25, 9.75), and a full stop low on the left, a disc r 2.25 at (6.25, 17.75), the pair drawn in toward the centre so the star's mass doesn't pull the drawing up and right: set on a diagonal like the
 * written pattern, the stop on the baseline and the star raised.
 */
const STAR = { c: [14.25, 9.75], arm: markArm + 0.5 } as const;
const STOP = { c: [6.25, 17.75], r: 2.25 } as const;

/** Regex: ".*", the any-match pattern. A glyph: no solid. */
export default defineIcon({
  id: 'regex',
  tier: 'standard',
  glyph: true,
  tags: ['regular expression', 'regexp', 'pattern', 'match', 'wildcard', 'search'],
  category: 'dev',
  parts: ({ p, s }) => {
    const [cx, cy] = STAR.c;
    const bars = [90, 30, -30].map((deg) => {
      const a = (deg * Math.PI) / 180;
      const [dx, dy] = [STAR.arm * Math.cos(a), STAR.arm * Math.sin(a)];
      return line(p(cx - dx, cy - dy), p(cx + dx, cy + dy));
    });
    return { star: part(bars, { origin: p(cx, cy) }), stop: part([dot(p(...STOP.c), s(STOP.r))]) };
  },
});
