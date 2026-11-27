import { defineIcon, line, part, polygon, type Ctx } from '@castalia/dsl';
import { ALIGN, alignFrame } from './align-start-vertical.ts';

type Pt = ReturnType<typeof alignFrame>;

/** A closed box like the family's `box`, with a tighter reach (1.5) so a short block can't read as a letter O. */
const block = ({ s }: Ctx, pt: Pt, u0: number, u1: number, v0: number, v1: number) =>
  polygon([
    [...pt(u0, v0), s(1.5)],
    [...pt(u1, v0), s(1.5)],
    [...pt(u1, v1), s(1.5)],
    [...pt(u0, v1), s(1.5)],
  ]);

/**
 * align-start-horizontal's layout mirrored onto a guide along the bottom (lifted 1.5 off the family's u 3.25 to hold
 * the optical centre, run 2–22), long box left, short box right. To keep it from reading as a bar chart the boxes are
 * closed blocks standing a stroke clear of the guide (4.5, a stroke of gap at 16), 6.25 wide and two strokes apart
 * (never under 3), so the guide runs well past each side; the long block is 11.5 tall, the short one 7. Outline only.
 */
export default defineIcon({
  id: 'align-end-horizontal',
  tier: 'lean',
  tags: ['align', 'bottom', 'bottom edge', 'layout', 'flex', 'items'],
  category: 'text-editing',
  parts: (ctx) => {
    const edge = ALIGN.edge + 1.5;
    const pt = alignFrame(ctx, 'horizontal', true);
    const foot = edge + 4.5;
    const g = Math.max(2 * (ctx.stroke / ctx.s(1)), 3);
    const [w, a] = [6.25, 12 - g / 2];
    return {
      boxes: part([block(ctx, pt, foot, foot + 11.5, a - w, a), block(ctx, pt, foot, foot + 7, 24 - a, 24 - a + w)]),
      guide: part([line(pt(edge, 2), pt(edge, 22))]),
    };
  },
});
