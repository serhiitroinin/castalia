import { defineIcon, dot, line, path, polyline, part, transformPath, type Ctx, type Element } from '@castalia/dsl';

/** Floor line under every door of the family (UI units). */
export const FLOOR = { y: 21.25, l: 2.5, r: 21.5 } as const;

/** The handle: a dot a little wider than the stroke. */
export function handle({ p, s, stroke }: Ctx, x: number, y: number): Element {
  return dot(p(x, y), Math.max(stroke * 0.65, s(1)));
}

/**
 * The frame: two jambs up from the floor to a lintel at `t` (corners eased at 2), x `l`–`r`, and the floor line.
 * Shared by door-closed and door-open.
 */
export function doorFrame({ p, s }: Ctx, l: number, r: number, t: number): Element[] {
  return [
    polyline([p(l, FLOOR.y), [...p(l, t), s(2)], [...p(r, t), s(2)], p(r, FLOOR.y)]),
    line(p(FLOOR.l, FLOOR.y), p(FLOOR.r, FLOOR.y)),
  ];
}

/** The door slab standing on the floor, x `l`–`r` up to `t`: its top corners eased at 1.5, its foot on the floor. */
export function doorSlab({ p, s }: Ctx, l: number, r: number, t: number): Element {
  return polyline([p(l, FLOOR.y), [...p(l, t), s(1.5)], [...p(r, t), s(1.5)], p(r, FLOOR.y)]);
}

/** Door's own slab: x 5.5–18.5 on the floor, its top a full round arch (radius 6.5, crown at y 2.5). */
const ARCHED = 'M5.5 21.25V9A6.5 6.5 0 0 1 18.5 9V21.25';

/**
 * Door: a tall slab with a round-arched top standing on the floor line, a round handle on the right (far enough
 * in to keep a gap to the edge at 16). No frame (door-closed adds one).
 */
export default defineIcon({
  id: 'door',
  tier: 'standard',
  tags: ['entrance', 'exit', 'entry', 'doorway', 'room', 'portal'],
  category: 'home',
  parts: (ctx) => ({
    door: part([
      path(transformPath(ARCHED, { scale: ctx.s(1) })),
      line(ctx.p(FLOOR.l, FLOOR.y), ctx.p(FLOOR.r, FLOOR.y)),
      handle(ctx, ctx.stroke / ctx.s(1) > 2 ? 13.5 : 14.25, 13.5),
    ]),
  }),
});
