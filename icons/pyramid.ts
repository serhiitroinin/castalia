import { defineIcon, line, part, polygon, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { cornerMid, hwUi, SOLID_REACH, SQUASH } from './cube.ts';
import { TRIANGLE } from './triangle.ts';

/**
 * The pyramid (UI units): a square base turned 45° in the solids' view, a rhombus as wide as the family triangle
 * (half-width 9.25 less the stroke's growth) whose sides climb 1 in 2. The front corner pulls the mass low, so
 * the figure spans 1.9 to 21.6 of ink to sit optically centred. Visible: the apex, the left, front and right base
 * corners, and the front edge up to the apex; the back corner and back edges are hidden and omitted. Every corner
 * at the solids' reach 2; the front edge ends on the apex and front corners' curves.
 */
export function pyramidPoints(ctx: Pick<Ctx, 'hw' | 's'>) {
  const hw = hwUi(ctx);
  const a = TRIANGLE.half + 0.75 - hw;
  // Ink from 1.9 (the rounded apex, a pointed form) to 21.6 (the front corner), the corners' insets added back.
  const front = 21.6 - hw + 0.2 * SOLID_REACH * 2 * Math.cos(Math.atan(2));
  const P: Vec = [12, 1.9 + hw - 0.65];
  const F: Vec = [12, front];
  const L: Vec = [12 - a, front - a * SQUASH];
  const R: Vec = [12 + a, front - a * SQUASH];
  return { P, R, F, L };
}

export function pyramidElements(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const { P, R, F, L } = pyramidPoints(ctx);
  const v = ([x, y]: Vec) => [...p(x, y), s(SOLID_REACH)] as [number, number, number];
  return [polygon([P, R, F, L].map(v)), line(p(...cornerMid(P, R, L)), p(...cornerMid(F, R, L)))];
}

/** Pyramid: a square pyramid, two faces showing. No solid. */
export default defineIcon({
  id: 'pyramid',
  tier: 'standard',
  tags: ['3d', 'shape', 'geometry', 'triangle', 'egypt', 'solid'],
  category: 'shapes',
  parts: (ctx) => ({ pyramid: part(pyramidElements(ctx)) }),
});
