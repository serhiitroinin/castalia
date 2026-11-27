import { defineIcon, line } from '@castalia/dsl';
import { ringMedia } from './circle-play.ts';
import { markArm } from './circle-plus.ts';

/** Arm of the two small marks: circle-plus's arm scaled to 0.65 (0.55 at 16 so both clear the ring). */
const arm = (k: number): number => markArm * (k > 2 ? 0.55 : 0.65);
/** Offset of each mark's centre from the ring centre, along the diagonal. */
const off = (k: number): number => (k > 2 ? 2.5 : 2.75);

/** circle's ring holding a small plus upper left and a matching minus lower right. No solid. */
export default defineIcon({
  id: 'circle-plus-minus',
  tier: 'lean',
  tags: ['plus', 'minus', 'add', 'subtract', 'toggle', 'difference'],
  category: 'shapes',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const k = stroke / s(1);
    const a = arm(k);
    const d = off(k);
    const [px, py] = [12 - d, 12 - d];
    const [mx, my] = [12 + d, 12 + d];
    const { ring, mark } = ringMedia(ctx, [
      line(p(px - a, py), p(px + a, py)),
      line(p(px, py - a), p(px, py + a)),
      line(p(mx - a, my), p(mx + a, my)),
    ]);
    return { ring, marks: mark };
  },
});
