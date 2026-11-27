import { defineIcon, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { n } from './cloud.ts';

/** Cubic handles for a quarter sine (rising from 0 to its crest), in radians along x and amplitude 1 along y. */
const QA = 0.5122866;
const QB = 1.0023137;

/**
 * A sine (UI units) on the axis `y` from `x0` to `x1`, `periods` full waves of amplitude `amp`, starting at a zero
 * crossing and rising (screen up) first; `flip` starts it falling. One cubic per quarter wave, so the curve is
 * smooth and exact to well under a hundredth.
 */
export function sineD(x0: number, x1: number, y: number, amp: number, periods: number, flip = false): string {
  const quarters = Math.round(periods * 4);
  const w = (x1 - x0) / quarters;
  const sx = w / (Math.PI / 2);
  const up = flip ? 1 : -1;
  let d = `M${n(x0)} ${n(y)}`;
  for (let q = 0; q < quarters; q++) {
    const xs = x0 + q * w;
    const sign = q % 4 < 2 ? up : -up;
    const pt = (u: number, v: number) => `${n(xs + u * sx)} ${n(y + sign * amp * v)}`;
    d +=
      q % 2 === 0
        ? `C${pt(QA, QA)} ${pt(QB, 1)} ${pt(Math.PI / 2, 1)}`
        : `C${pt(Math.PI / 2 - QB, 1)} ${pt(Math.PI / 2 - QA, QA)} ${pt(Math.PI / 2, 0)}`;
  }
  return d;
}

/** A sine as an element (UI units in, the active grid out). */
export function sine(ctx: Ctx, x0: number, x1: number, y: number, amp: number, periods: number, flip = false): Element {
  return path(transformPath(sineD(x0, x1, y, amp, periods, flip), { scale: ctx.s(1) }));
}

/**
 * Wave-sine: one full sine wave across the live area on the centre line, crest left and trough right, amplitude
 * 5.25 so the crest and trough reach the 20 keyline's top and bottom thirds. The single wave of the waves family
 * (`waves`, `waves-horizontal` stack the same curve). A glyph: no solid.
 */
export default defineIcon({
  id: 'wave-sine',
  tier: 'standard',
  glyph: true,
  tags: ['sine wave', 'signal', 'oscillator', 'frequency', 'audio', 'synth'],
  category: 'media',
  parts: (ctx) => ({ wave: part([sine(ctx, 2.75, 21.25, 12, 5.25, 1)]) }),
});
