import { defineIcon, dot, line, part } from '@castalia/dsl';

/**
 * The segment (UI units): a straight stroke from lower left (5.5, 18.5) to upper right (18.5, 5.5), each end
 * marked by a round end-point dot of ink radius 2.25 (2.5 at 16, where the stroke is heavier), so the ends read
 * as points and not as caps.
 */
const ENDS: readonly (readonly [number, number])[] = [
  [5.5, 18.5],
  [18.5, 5.5],
];

/** Segment: a line between two end-point dots, the drawing tool's straight line. A glyph: no solid. */
export default defineIcon({
  id: 'segment',
  tier: 'lean',
  glyph: true,
  tags: ['line', 'straight', 'endpoints', 'geometry', 'draw', 'shape'],
  category: 'design',
  parts: ({ p, s, stroke }) => {
    const r = stroke / s(1) > 2 ? 2.5 : 2.25;
    return {
      line: part([line(p(5.5, 18.5), p(18.5, 5.5))]),
      ends: part(ENDS.map((c) => dot(p(...c), s(r)))),
    };
  },
});
