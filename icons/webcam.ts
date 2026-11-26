import { circle, defineIcon, line, part, type Ctx } from '@castalia/dsl';
import { lensR } from './camera.ts';

/** Head: a ball r 7.25 centred at (12, 10), so its ink tops out on the live area; the stand drops from its base. */
export const HEAD = { c: [12, 10] as const, r: 7.25 } as const;
/** Foot: a 10-wide floor line on the bottom of the live area. */
const FOOT = { half: 5, y: 21 } as const;

/**
 * Webcam: a round camera head holding camera's lens (same radius per size, centred in the ball), on a short
 * neck and a flat foot. No solid.
 */
export default defineIcon({
  id: 'webcam',
  tier: 'standard',
  tags: ['camera', 'video call', 'conference', 'meeting', 'stream', 'web camera'],
  category: 'media',
  parts: ({ p, s, stroke }: Ctx) => {
    const [cx, cy] = HEAD.c;
    const bottom = cy + HEAD.r;
    return {
      head: part([circle(p(cx, cy), s(HEAD.r))]),
      lens: part([circle(p(cx, cy), s(lensR(stroke / s(1))))], { origin: p(cx, cy) }),
      stand: part([line(p(cx, bottom), p(cx, FOOT.y)), line(p(cx - FOOT.half, FOOT.y), p(cx + FOOT.half, FOOT.y))]),
    };
  },
});
