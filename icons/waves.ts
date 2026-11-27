import { defineIcon, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { sineD } from './wave-sine.ts';

/** A stack of waves (UI units): wave-sine's curve repeated down the canvas. */
export interface WaveStack {
  /** Axis of each row. */
  readonly ys: readonly number[];
  readonly amp: number;
  readonly periods: number;
  /** Ends of every row (default the live area, 2.75–21.25). */
  readonly x0?: number;
  readonly x1?: number;
}

/**
 * The shared wave helper: identical sines (same phase, so neighbours run parallel and the gap between them is the
 * row step less the slope's squeeze) as one path (one element, inside the detail budget).
 */
export function waveStack(ctx: Ctx, { ys, amp, periods, x0 = 2.75, x1 = 21.25 }: WaveStack): Element {
  return path(transformPath(ys.map((y) => sineD(x0, x1, y, amp, periods)).join(''), { scale: ctx.s(1) }));
}

/**
 * Waves: three rows of rolling water, one and a half waves each, taller and fewer than waves-horizontal's ripples
 * (amplitude 1.75, rows 6 apart), centred on the canvas. Three rows, not two, so it never reads as the aquarius
 * glyph. 16 eases the amplitude to 1.5 so the rows keep a stroke clear. No solid. Motion: the water drifts
 * sideways on hover.
 */
export default defineIcon({
  id: 'waves',
  tier: 'standard',
  tags: ['water', 'ocean', 'sea', 'surf', 'tide', 'swimming'],
  category: 'weather',
  solid: false,
  parts: (ctx) => {
    const amp = ctx.stroke / ctx.s(1) > 2 ? 1.5 : 1.75;
    return { water: part([waveStack(ctx, { ys: [6, 12, 18], amp, periods: 1.5 })], { origin: ctx.p(12, 12) }) };
  },
  motion: { recipes: [nudge('water', [1, 0])] },
});
