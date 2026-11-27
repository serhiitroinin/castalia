import { circle, defineIcon, dot, part, polyline, type Vec } from '@castalia/dsl';

/**
 * The bat's round head (upper right), its short wide handle leaving the rim toward the lower left (the opposite
 * corner to search's handle), and the ball in the free lower-right corner.
 */
const HEAD = { c: [13.25, 9.75] as Vec, r: 7 };
const HANDLE = { angle: 135, len: 4.25, half: 2.375 } as const;
const BALL = { c: [19.25, 19.25] as Vec, r: 1.75 };

/**
 * Ping-pong: a table-tennis bat, a big round head with a short, wide handle leaving it toward the lower left (open
 * where it meets the head, so the two read as one bat; wide and pointing away from search's lens handle), and the
 * ball, a solid dot, in the free corner below right. No solid.
 */
export default defineIcon({
  id: 'ping-pong',
  tier: 'standard',
  tags: ['table tennis', 'paddle', 'bat', 'ball', 'sport', 'game'],
  category: 'sports',
  parts: (ctx) => {
    const { p, s } = ctx;
    const a = (HANDLE.angle * Math.PI) / 180;
    const u: Vec = [Math.cos(a), Math.sin(a)];
    const n: Vec = [-u[1], u[0]];
    const t0 = Math.sqrt(HEAD.r ** 2 - HANDLE.half ** 2);
    const t1 = HEAD.r + HANDLE.len;
    const at = (t: number, w: number): Vec => [HEAD.c[0] + u[0] * t + n[0] * w, HEAD.c[1] + u[1] * t + n[1] * w];
    return {
      bat: part([
        circle(p(...HEAD.c), s(HEAD.r)),
        polyline([
          p(...at(t0, -HANDLE.half)),
          [...p(...at(t1, -HANDLE.half)), s(1.2)],
          [...p(...at(t1, HANDLE.half)), s(1.2)],
          p(...at(t0, HANDLE.half)),
        ]),
      ]),
      ball: part([dot(p(...BALL.c), s(BALL.r))]),
    };
  },
});
