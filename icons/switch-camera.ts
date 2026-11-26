import { circle, defineIcon, part, polyline, type Ctx } from '@castalia/dsl';
import { OVERRUN } from './arrow-up.ts';

/**
 * Camera body as a landscape squircle (centrelines 2.75–21.25 × 5.5–18.5, reach 4.5, so the ink is the
 * 20-wide keyline), split at the middle of its top and bottom edges into two halves that each end in an
 * open head: the body itself turns round the lens.
 */
const BODY = { l: 2.75, r: 21.25, t: 5.5, b: 18.5, reach: 4.5 } as const;
/** Top head's tip x; the bottom head is its point mirror (24 − TIP). */
const TIP = 9.5;
/**
 * arrow-right's 90° head at a 3 wing (not 4.5): the wings stand 3 above and below the edge, which is
 * all the room the live area leaves over a body this tall.
 */
const WING = 3;
/** Gap from a head's tip to the other half's start: a 4.5 run, two 16px strokes. */
const GAP = 4.5;
/** Lens radius per stroke `k`: 3 at 20/24, 2.5 at 16 so it clears the heads' inner wings by a stroke. */
const lensR = (k: number): number => (k > 2 ? 2.5 : 3);

/**
 * Switch camera (front / rear): a camera body whose outline is two arrows chasing each other round the
 * lens, clockwise. Point-symmetric about the centre. No solid.
 */
export default defineIcon({
  id: 'switch-camera',
  tier: 'standard',
  tags: ['camera', 'flip', 'selfie', 'front', 'rear', 'swap'],
  category: 'media',
  parts: ({ p, s, stroke }: Ctx) => {
    const { l, r, t, b, reach } = BODY;
    const tipB = 24 - TIP;
    return {
      body: part([
        polyline([p(tipB - GAP, b), [...p(l, b), s(reach)], [...p(l, t), s(reach)], p(TIP - OVERRUN, t)]),
        polyline([p(TIP - WING, t - WING), p(TIP, t), p(TIP - WING, t + WING)]),
        polyline([p(TIP + GAP, t), [...p(r, t), s(reach)], [...p(r, b), s(reach)], p(tipB + OVERRUN, b)]),
        polyline([p(tipB + WING, b - WING), p(tipB, b), p(tipB + WING, b + WING)]),
      ]),
      lens: part([circle(p(12, (t + b) / 2), s(lensR(stroke / s(1))))]),
    };
  },
});
