import { defineIcon, part, path, polyline, type Ctx, type Element } from '@castalia/dsl';
import { turn } from './_motion.ts';
import { OVERRUN } from './arrow-up.ts';
import { clockHands, strokeK } from './clock.ts';
import { ARC_START, HEAD_SHARE, TIP } from './rotate-cw.ts';
import { timerCrown, timerButton, TIMER_C, timerR } from './timer.ts';

/**
 * rotate-ccw's arc and head on the stopwatch ring: rotate-cw's construction (`rotateArc`, which only draws
 * circle-plus's ring) re-run at the timer's centre and radius. Counter-clockwise: the 70° gap at the left,
 * the open head (wing `HEAD_SHARE` · r) at the top left.
 */
function timerArc({ p, s }: Ctx, r: number): Element[] {
  const [cx, cy] = TIMER_C;
  const W = HEAD_SHARE * r;
  const rad = (d: number) => (d * Math.PI) / 180;
  const at = (a: number) => [cx - r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))] as const;
  const t = rad(TIP);
  const tip = at(TIP);
  const u = [Math.sin(t), Math.cos(t)] as const;
  const n = [-u[1], u[0]] as const;
  const wing = (side: 1 | -1) => p(tip[0] - W * u[0] + side * W * n[0], tip[1] - W * u[1] + side * W * n[1]);
  const end = at(TIP - (OVERRUN / r) * (180 / Math.PI));
  const pt = (q: readonly [number, number]) => p(q[0], q[1]).join(' ');
  return [path(`M${pt(at(ARC_START))} A${s(r)} ${s(r)} 0 1 0 ${pt(end)}`), polyline([wing(1), p(tip[0], tip[1]), wing(-1)])];
}

/**
 * Timer-reset: the stopwatch with its ring opened into a counter-clockwise arrow (rotate-ccw's arc and head
 * at the timer's radius), clock's bent hands, the crown and side button. Reset or restart a timer. No solid.
 * Motion: the hands turn back.
 */
export default defineIcon({
  id: 'timer-reset',
  tier: 'standard',
  tags: ['stopwatch', 'restart', 'reset', 'countdown', 'time', 'again'],
  category: 'time',
  parts: (ctx) => {
    const r = timerR(strokeK(ctx));
    const { p } = ctx;
    return {
      face: part(timerArc(ctx, r), { origin: p(...TIMER_C) }),
      hands: part([clockHands(ctx, TIMER_C, r)], { origin: p(...TIMER_C) }),
      crown: part([timerCrown(ctx), timerButton(ctx)]),
    };
  },
  motion: { recipes: [turn('hands', -360, 'hover', 'rewind')] },
});
