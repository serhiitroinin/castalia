import { defineIcon, line, part, type Ctx } from '@castalia/dsl';
import { markArm } from './circle-plus.ts';
import { BODY, videoParts } from './video.ts';

/**
 * The plus: circle-plus's mark (arms 4) cut down to fit the body, arms 2.75 from 20px and 2.25 at 16, where
 * the 2.25 stroke would otherwise crowd the body's sides.
 */
const armFor = (k: number): number => (k > 2 ? markArm - 1.75 : markArm - 1.25);

/** The plus on the body's centre; knocked out of the filled body in solid. */
function plusMark({ p, s, stroke, solid }: Ctx) {
  const cx = (BODY.l + BODY.r) / 2;
  const cy = (BODY.t + BODY.b) / 2;
  const a = armFor(stroke / s(1));
  const o = solid ? { knock: true } : {};
  return [line(p(cx - a, cy), p(cx + a, cy), o), line(p(cx, cy - a), p(cx, cy + a), o)];
}

/**
 * Video-plus: the camcorder with a plus (circle-plus's mark, arms 2.75) on the body's centre in place of the
 * recording light. A corner modifier as on camera-plus would have to bite the wedge, whose corners fill the
 * right edge; inside the body the camcorder stays whole. Solid: body and wedge fill, the plus cuts out.
 */
export default defineIcon({
  id: 'video-plus',
  tier: 'standard',
  tags: ['video', 'add video', 'new recording', 'camcorder', 'record', 'plus'],
  category: 'media',
  solid: true,
  parts: (ctx) => ({ ...videoParts(ctx, { light: false }), plus: part(plusMark(ctx), { origin: ctx.p((BODY.l + BODY.r) / 2, (BODY.t + BODY.b) / 2) }) }),
});
