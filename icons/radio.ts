import { circle, defineIcon, line, part, roundedRect, type Ctx } from '@castalia/dsl';
import { pulse } from './_motion.ts';

/** Body: landscape squircle, centrelines x 2.75–21.25, y 7–20.5 (reach 3.5); the antenna rises from its top. */
export const BODY = { left: 2.75, right: 21.25, top: 7, bottom: 20.5, reach: 3.5 } as const;

/**
 * Radio set: a landscape body, an antenna leaving the top edge up to the right, a round speaker on the left
 * and two tuning lines on the right. Every inner gap is two strokes at the active size, so at 16px the
 * speaker shrinks (r 3 → 2.25) and the tuning lines become one. Solid: body filled, speaker and lines cut out.
 */
export function radioParts({ p, s, stroke }: Ctx) {
  const { left, right, top, bottom, reach } = BODY;
  const g = 2 * (stroke / s(1));
  const small = stroke / s(1) > 2;
  const cy = (top + bottom) / 2;
  const r = Math.min(3, (bottom - top) / 2 - g);
  const cx = left + g + r;
  const x0 = cx + r + g;
  const x1 = right - g;
  const tuning = small ? [cy] : [cy - 2, cy + 2];
  return {
    antenna: part([line(p(9, top), p(18.5, 2.75))]),
    body: part([roundedRect(...p(left, top), s(right - left), s(bottom - top), s(reach), { fill: true })]),
    speaker: part([circle(p(cx, cy), s(r), { knock: true })], { origin: p(cx, cy) }),
    tuning: part(tuning.map((y) => line(p(x0, y), p(x1, y), { knock: true }))),
  };
}

/** Radio: body, antenna, speaker and tuning lines. Motion: the speaker pulses while it plays. */
export default defineIcon({
  id: 'radio',
  tier: 'rich',
  tags: ['fm', 'broadcast', 'receiver', 'audio', 'station', 'tuner'],
  category: 'media',
  solid: true,
  parts: (ctx) => radioParts(ctx),
  motion: { recipes: [pulse(['speaker'], 'scale', 'play')] },
});
