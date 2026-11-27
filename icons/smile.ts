import { defineIcon, line, path, type Ctx, type Element } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { ringMedia } from './circle-play.ts';

/** True at 16px (stroke 2.25 in 24-unit space). */
export const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/** The eyes: short upright strokes (face-id's eyes, shorter), their top and bottom and distance off the centre line. */
export const EYE = { t: 8, b: 9.75, x: 3.5 } as const;

/**
 * The face every face icon draws: circle's ring (circle-play's `ringMedia`, ink on the circle keyline) with two
 * short upright eyes above the centre and `mouth` below. Solid: filled disc, eyes and mouth cut out.
 */
export function face(ctx: Ctx, mouth: readonly Element[]) {
  const { p } = ctx;
  const { t, b, x } = EYE;
  return ringMedia(ctx, [line(p(12 - x, t), p(12 - x, b)), line(p(12 + x, t), p(12 + x, b)), ...mouth]);
}

/**
 * A half-disc mouth (UI units): a flat edge `w` either side of the centre line at `y`, closed by a half circle
 * below it (`up` false, a grin) or above it (`up` true, the frown's open mouth). Solid: cut out whole.
 */
export function halfMouth(ctx: Ctx, y: number, w: number, up: boolean): Element {
  const { p, s, solid } = ctx;
  const P = (x: number, yy: number): string => p(x, yy).map((n) => +n.toFixed(4)).join(' ');
  const r = +s(w).toFixed(4);
  return path(`M${P(12 - w, y)}H${p(12 + w, y)[0]}A${r} ${r} 0 0 ${up ? 0 : 1} ${P(12 - w, y)}Z`, { fill: solid });
}

/** Smile: an open grin, a half disc hanging from a flat top a stroke and a half under the eyes. */
export const smileMouth = (ctx: Ctx): Element => (is16(ctx) ? halfMouth(ctx, 13, 3.5, false) : halfMouth(ctx, 13, 4, false));

/** Smile: the face with a smiling mouth. Solid: filled disc, features cut out. Motion: a small pop on hover. */
export default defineIcon({
  id: 'smile',
  tier: 'standard',
  tags: ['emoji', 'face', 'happy', 'smiley', 'emotion', 'mood'],
  category: 'people',
  solid: true,
  parts: (ctx) => face(ctx, [smileMouth(ctx)]),
  motion: { recipes: [pop(['mark'], 'hover', 'smile')] },
});
