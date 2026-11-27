import { defineIcon, line, part, polyline } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';

/**
 * Letter-spacing (UI units, centrelines): baseline's A shrunk to cap height 10.75 (apex (12, 3) at reach 2,
 * feet 10 apart on y 13.75, bar at 10.25), over a double arrow at y 19 from 3.5 to 20.5 with short heads
 * (wings 2, arrow-up's head scaled down) reaching well past the letter's feet. The A stays small and high so
 * the long arrow does not drag the optical centre down.
 */
const A = { apex: [12, 3], half: 5, foot: 13.75, bar: 10.25 } as const;
const ARROW = { y: 19, from: 3.5, to: 20.5, wing: 2 } as const;

/** Letter-spacing: an A over a two-headed horizontal arrow (tracking). A glyph: no solid. */
export default defineIcon({
  id: 'letter-spacing',
  tier: 'standard',
  glyph: true,
  tags: ['tracking', 'kerning', 'character spacing', 'typography', 'text', 'font'],
  category: 'text-editing',
  parts: (ctx) => {
    const { p, s } = ctx;
    const [ax, ay] = A.apex;
    const w = A.half * ((A.bar - ay) / (A.foot - ay));
    const mid = (ARROW.from + ARROW.to) / 2;
    const [, headL] = arrowBetween(ctx, [mid, ARROW.y], [ARROW.from, ARROW.y], ARROW.wing);
    const [, headR] = arrowBetween(ctx, [mid, ARROW.y], [ARROW.to, ARROW.y], ARROW.wing);
    return {
      letter: part([
        polyline([p(ax - A.half, A.foot), [...p(ax, ay), s(2)], p(ax + A.half, A.foot)]),
        line(p(ax - w, A.bar), p(ax + w, A.bar)),
      ]),
      arrow: part([line(p(ARROW.from + 0.5, ARROW.y), p(ARROW.to - 0.5, ARROW.y)), headL!, headR!]),
    };
  },
});
