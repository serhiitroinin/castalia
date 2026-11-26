import { circle, defineIcon, dot, line, part, polyline, roundedRect } from '@castalia/dsl';

/**
 * Cassette: shell 18.5×15 on centre (landscape keyline, reach 4.5), two reels r 1.75 on y 10, and the
 * tape-head bridge rising from the bottom edge (reach 1.5 at its shoulders), the tape run joining the reels
 * (without it two reels over the bridge read as a face). At 16 the reels become dots: rings that small fill
 * in. No solid (research/concepts.json).
 */
export default defineIcon({
  id: 'cassette-tape',
  tier: 'rich',
  tags: ['cassette', 'tape', 'audio', 'music', 'mixtape', 'recording'],
  category: 'media',
  parts: ({ p, s, stroke }) => {
    const small = stroke / s(1) > 2;
    const reel = (x: number) => (small ? dot(p(x, 10), s(1.5)) : circle(p(x, 10), s(1.75)));
    return {
      shell: part([roundedRect(...p(2.75, 4.5), s(18.5), s(15), s(4.5))]),
      // The tape run: along the reels' bottoms, or through the dots at 16 (a bottom line would crowd the bridge).
      reels: part([reel(8.25), reel(15.75), small ? line(p(8.25, 10), p(15.75, 10)) : line(p(8.25, 11.75), p(15.75, 11.75))]),
      bridge: part([polyline([p(6.5, 19.5), [...p(8, 15.5), s(1.5)], [...p(16, 15.5), s(1.5)], p(17.5, 19.5)])]),
    };
  },
});
