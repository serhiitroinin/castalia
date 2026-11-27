import { defineIcon, line, part, type Ctx, type Element } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { pointerParts, type PointerPlace } from './mouse-pointer.ts';

/**
 * Click rays (UI units): three short strokes fanned round the cursor's tip, up and to the left, where the
 * cursor has no ink. They start `gap` out from the tip, at least two strokes so they never touch the head,
 * and run `len` on. Angles: 0° east, clockwise.
 */
const RAYS = { angles: [180, 225, 270], len: 2.25, gap: 3 } as const;

/**
 * Per size: the cursor scaled down (0.7 at 16, 0.75 at 20, 0.8 at 24) with its tip moved in, so the rays
 * (whose gap grows with the stroke) stay in the live area above and left of it.
 */
function layout(ctx: Ctx): { at: PointerPlace; gap: number } {
  const units = ctx.stroke / ctx.s(1);
  const gap = Math.max(RAYS.gap, 2 * units);
  if (units > 2) return { at: { x: 11, y: 9.25, f: 0.7 }, gap };
  if (units > 1.6) return { at: { x: 8.75, y: 8.5, f: 0.75 }, gap };
  return { at: { x: 8.5, y: 7.75, f: 0.8 }, gap };
}

/**
 * Mouse pointer click: the arrow cursor (shared with mouse-pointer), scaled down, with three click rays
 * near its tip. No solid. Motion: the rays pop on hover.
 */
export default defineIcon({
  id: 'mouse-pointer-click',
  tier: 'standard',
  tags: ['cursor', 'click', 'press', 'select', 'tap', 'pointer'],
  category: 'devices',
  parts: (ctx) => {
    const { p } = ctx;
    const { at, gap } = layout(ctx);
    const ray = (deg: number): Element => {
      const r = (deg * Math.PI) / 180;
      const [dx, dy] = [Math.cos(r), Math.sin(r)];
      return line(p(at.x + dx * gap, at.y + dy * gap), p(at.x + dx * (gap + RAYS.len), at.y + dy * (gap + RAYS.len)));
    };
    return {
      ...pointerParts(ctx, at),
      rays: part(RAYS.angles.map(ray), { origin: p(at.x, at.y) }),
    };
  },
  motion: { recipes: [pop(['rays'], 'hover', 'click')] },
});
