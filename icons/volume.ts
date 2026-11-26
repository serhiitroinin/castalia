import { arc, defineIcon, part, polygon, type Ctx } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Speaker: one soft polygon, a 4 × 7 box (x 2.75–6.75, y 8.5–15.5) flaring into a cone whose mouth is the
 * vertical at x 11.5 (y 4.25–19.75). Outer corners reach 2, the box-to-cone joints 1.2, the cone lips 1.5.
 */
export const SPEAKER = { l: 2.75, joint: 6.75, mouth: 11.5, box: [8.5, 15.5], cone: [4.25, 19.75] } as const;

/**
 * Sound waves: arcs about (10, 12), 4.5 apart (the audio-lines spacing). The inner wave crests at x 17,
 * 5.5 clear of the mouth, and spans ±34° so its tips stay about a 16px stroke clear of the cone; the outer
 * crests at x 21.5 and opens to ±42°.
 */
export const WAVES = { c: [10, 12] as const, radii: [7, 11.5], spans: [34, 42] } as const;

/** The speaker outline (filled in solid). */
export function speaker({ p, s }: Ctx) {
  const { l, joint, mouth, box, cone } = SPEAKER;
  return polygon(
    [
      [...p(l, box[0]), s(2)],
      [...p(joint, box[0]), s(1.2)],
      [...p(mouth, cone[0]), s(1.5)],
      [...p(mouth, cone[1]), s(1.5)],
      [...p(joint, box[1]), s(1.2)],
      [...p(l, box[1]), s(2)],
    ],
    { fill: true },
  );
}

/** Wave `i` (0 inner, 1 outer). */
export function wave({ p, s }: Ctx, i: 0 | 1) {
  const span = WAVES.spans[i];
  return arc(p(...WAVES.c), s(WAVES.radii[i]), -span, span);
}

/**
 * Volume: the speaker with two sound waves. Solid: the speaker fills, the waves stay lines.
 * The anchor for volume-low and volume-off.
 */
export default defineIcon({
  id: 'volume',
  tier: 'standard',
  tags: ['speaker', 'sound', 'audio', 'loud', 'volume up', 'unmute'],
  category: 'media',
  solid: true,
  parts: (ctx) => ({
    speaker: part([speaker(ctx)], { origin: ctx.p(SPEAKER.mouth, 12) }),
    'wave-inner': part([wave(ctx, 0)], { origin: ctx.p(...WAVES.c) }),
    'wave-outer': part([wave(ctx, 1)], { origin: ctx.p(...WAVES.c) }),
  }),
  motion: { recipes: [pop(['wave-inner', 'wave-outer'], 'state', 'unmute', 60)] },
});
