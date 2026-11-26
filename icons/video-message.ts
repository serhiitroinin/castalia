import { defineIcon, part, polygon, type Ctx, type Vec } from '@castalia/dsl';
import { PLAY } from './step-forward.ts';
import { playTriangle } from './play.ts';

/**
 * Speech bubble: a landscape squircle (centrelines 2.75–21.25 × 2.75–17.25, container reach 5) whose left
 * side runs straight on down into a tail pointing to the bottom-left corner (tip 2.75 21, reach 1.5).
 */
const BUBBLE = { l: 2.75, r: 21.25, t: 2.75, b: 17.25, reach: 5, tail: { x: 8.75, tip: 21, reach: 1.5 } } as const;
/** Centre of the bubble's face, where the play mark sits. */
const FACE: Vec = [12, (BUBBLE.t + BUBBLE.b) / 2];
/** Scale of the play mark (play's soft triangle): 0.55, 7.7 across, so it keeps two strokes of air to the bubble. */
const K = 0.55;

function bubble({ p, s }: Ctx) {
  const { l, r, t, b, reach, tail } = BUBBLE;
  return polygon([
    [...p(l, t), s(reach)],
    [...p(r, t), s(reach)],
    [...p(r, b), s(reach)],
    [...p(tail.x, b), s(2)],
    [...p(l, tail.tip), s(tail.reach)],
  ]);
}

/**
 * Video message: a speech bubble (tail to the bottom left) with the set's play triangle on its face, a chat
 * that carries a clip or call. The base sits a third of the length left of centre so the triangle's centroid is
 * on the face's centre. Outline only.
 */
export default defineIcon({
  id: 'video-message',
  tier: 'standard',
  tags: ['video chat', 'video call', 'chat', 'message', 'conversation', 'play'],
  category: 'media',
  parts: (ctx) => ({
    bubble: part([bubble(ctx)]),
    play: part([playTriangle(ctx, FACE[0] - (PLAY.along * K) / 3, FACE[1], K)], { origin: ctx.p(...FACE) }),
  }),
});
