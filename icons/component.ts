import { defineIcon, part, polygon, type Ctx, type Element } from '@castalia/dsl';

/**
 * Four diamonds (squares on their points) set in a larger diamond about the centre (UI units). `offset` is
 * each diamond's distance from the centre along its axis, `h` its half-diagonal. The tips keep a tight joint
 * (reach 1.2) so each unit reads as a diamond, not a dot. Per stroke the facing sides of neighbours keep two
 * strokes of centreline apart (√2·(offset − h) ≥ 2·stroke) and the outer tips land on the live area's edge
 * (offset + h ≈ 10, a pointed form may overshoot by 0.25), so the four units fill the diamond outline.
 */
const LAYOUT = { 16: { offset: 6.65, h: 3.45 }, 20: { offset: 6.33, h: 3.77 }, 24: { offset: 6.1, h: 4 } } as const;
const REACH = 1.2;

function tile({ p, s }: Ctx, cx: number, cy: number, h: number): Element {
  const v = (x: number, y: number) => [...p(cx + x, cy + y), s(REACH)] as [number, number, number];
  return polygon([v(0, -h), v(h, 0), v(0, h), v(-h, 0)]);
}

/** Component: four diamonds in a diamond, the design-tool symbol for a reusable part. No solid. */
export default defineIcon({
  id: 'component',
  tier: 'standard',
  tags: ['symbol', 'module', 'element', 'design system', 'reusable', 'instance'],
  category: 'dev',
  parts: (ctx) => {
    const k = ctx.stroke / ctx.s(1);
    const { offset: o, h } = k > 2 ? LAYOUT[16] : k > 1.6 ? LAYOUT[20] : LAYOUT[24];
    return {
      top: part([tile(ctx, 12, 12 - o, h)]),
      right: part([tile(ctx, 12 + o, 12, h)]),
      bottom: part([tile(ctx, 12, 12 + o, h)]),
      left: part([tile(ctx, 12 - o, 12, h)]),
    };
  },
});
