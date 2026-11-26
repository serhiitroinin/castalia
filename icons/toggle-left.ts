import { defineIcon, dot, part, path, transformPath, type Ctx } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * Track: a true pill (a switch is a stadium by convention, like a circle is round), centrelines
 * x 2.75–21.25 (ink on the 20-wide keyline), y 6–18, half-circle ends of radius 6.
 */
export const TRACK = { l: 2.75, r: 21.25, t: 6, b: 18 } as const;

/**
 * The switch drawing shared by toggle-left and toggle-right: the pill track and a filled knob centred in
 * one end (concentric with it), its ink a stroke clear of the track (r 3.75 at 24, 3.25 at 20, 2.5 at 16).
 * `on` puts the knob at the right end.
 */
export function toggleParts({ p, s, stroke, hw }: Ctx, on: boolean) {
  const { l, r: right, t, b } = TRACK;
  const half = (b - t) / 2;
  const knobR = Math.floor(((s(half) - hw - stroke) / s(1)) * 4) / 4;
  const cx = on ? right - half : l + half;
  const cy = (t + b) / 2;
  return {
    track: part([
      path(
        transformPath(
          `M${l + half} ${t}H${right - half}A${half} ${half} 0 0 1 ${right - half} ${b}H${l + half}A${half} ${half} 0 0 1 ${l + half} ${t}Z`,
          { scale: s(1) },
        ),
      ),
    ]),
    knob: part([dot(p(cx, cy), s(knobR))], { origin: p(cx, cy) }),
  };
}

/** Toggle off: the pill switch with its knob at the left. No solid. Motion: the knob tugs toward on. */
export default defineIcon({
  id: 'toggle-left',
  tier: 'lean',
  tags: ['switch', 'toggle', 'off', 'disabled', 'setting', 'control'],
  category: 'status',
  parts: (ctx) => toggleParts(ctx, false),
  motion: { recipes: [nudge('knob', [1, 0], 'state', 'slide')] },
});
