import { defineIcon, line, part, polyline, roundedRect, type Ctx, type Element } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/** Stroke in 24-unit space (2.25 at 16, 1.8 at 20, 1.5 at 24). */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * mail's envelope scaled down and moved right (UI units, centrelines) to leave room for the speed lines on
 * its trailing side: 13 × 10.5 (narrower at 20 and 16), reach 3.5 (the nested reach on a smaller box). The flap keeps mail's
 * proportions: off the walls 0.36 of the way down, its vertex 0.68 down at reach 2.
 */
export const FLYING = { l: 8.5, r: 21.5, t: 6.75, b: 17.25 } as const;

/** The envelope's left wall: 8.5 at 24, a little further right at 20 and 16 so the speed lines keep their length. */
const leftWall = (ctx: Ctx): number => (strokeK(ctx) > 2 ? 9.5 : strokeK(ctx) > 1.6 ? 9 : FLYING.l);

function flyingEnvelope(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const { r, t, b } = FLYING;
  const l = leftWall(ctx);
  const h = b - t;
  return [
    roundedRect(...p(l, t), s(r - l), s(h), s(3.5)),
    polyline([p(l, t + 0.36 * h), [...p((l + r) / 2, t + 0.68 * h), s(2)], p(r, t + 0.36 * h)]),
  ];
}

/**
 * Speed lines on the envelope's left, ending a stroke of ink short of its wall. Two at 16 and 20 (the long
 * one high, the short one low), three at 24 (long in the middle). Starts on the live area's left edge.
 */
function speedLines(ctx: Ctx): Element[] {
  const { p } = ctx;
  const k = strokeK(ctx);
  const end = leftWall(ctx) - 2 * k;
  const rows: [number, number][] =
    k > 1.6
      ? [
          [9.75, 2.5],
          [14.25, end - 1.5],
        ]
      : [
          [9, end - 1.5],
          [12, 2.5],
          [15, end - 1.5],
        ];
  return rows.map(([y, x0]) => line(p(x0, y), p(end, y)));
}

/**
 * Send-mail: mail's envelope on the move, smaller and to the right, with speed lines trailing on its left.
 * Mail being sent (send is the bare paper plane). No solid. Hover: the envelope darts right.
 */
export default defineIcon({
  id: 'send-mail',
  tier: 'standard',
  tags: ['email', 'envelope', 'outgoing', 'deliver', 'speed', 'whoosh'],
  category: 'communication',
  parts: (ctx) => ({
    envelope: part(flyingEnvelope(ctx)),
    lines: part(speedLines(ctx)),
  }),
  motion: { recipes: [nudge('envelope', [1, 0])] },
});
