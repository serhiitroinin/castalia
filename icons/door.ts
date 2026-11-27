import { defineIcon, dot, line, polyline, part, roundedRect, type Ctx, type Element } from '@castalia/dsl';

/** Floor line under every door of the family (UI units). */
export const FLOOR = { y: 21.25, l: 2.5, r: 21.5 } as const;

/** The family's frame (UI units): jambs at x 4 and 20, lintel at y 2.75, centred. door-closed and door-open. */
export const FRAME = { l: 4, r: 20, t: 2.75 } as const;

/** The handle: a dot a little wider than the stroke. */
export function handle({ p, s, stroke }: Ctx, x: number, y: number): Element {
  return dot(p(x, y), Math.max(stroke * 0.65, s(1)));
}

/**
 * The frame: two jambs up from the floor to a lintel at `t` (corners eased at 2), x `l`–`r`, and the floor line
 * across `floor` (the full floor by default; door-closed keeps it to the frame's width as a threshold).
 * Shared by door-closed and door-open.
 */
export function doorFrame(
  { p, s }: Ctx,
  l: number,
  r: number,
  t: number,
  floor: readonly [number, number] = [FLOOR.l, FLOOR.r],
): Element[] {
  return [
    polyline([p(l, FLOOR.y), [...p(l, t), s(2)], [...p(r, t), s(2)], p(r, FLOOR.y)]),
    line(p(floor[0], FLOOR.y), p(floor[1], FLOOR.y)),
  ];
}

/** The door slab standing on the floor, x `l`–`r` up to `t`: its top corners eased at 1.5, its foot on the floor. */
export function doorSlab({ p, s }: Ctx, l: number, r: number, t: number): Element {
  return polyline([p(l, FLOOR.y), [...p(l, t), s(1.5)], [...p(r, t), s(1.5)], p(r, FLOOR.y)]);
}

/** Door's slab (UI units): x 5.5–18.5 on the floor, up to a flat top at y 2.75 (door-closed's lintel height). */
const SLAB = { l: 5.5, r: 18.5, t: 2.75 } as const;

/**
 * The light in the slab's upper half (UI units): a panel 4 in from the slab's sides and under its top,
 * eased at 1.5; the handle sits under it on the right.
 */
const PANEL = { l: 9.5, r: 14.5, t: 6.75, b: 11, reach: 1.5 } as const;

/**
 * Door: the family's slab (`doorSlab`, flat top with eased corners) full size, standing on the floor line, a light (a
 * wide panel) in its upper half and a round handle under it on the right (far enough in to keep a gap to the edge at 16).
 * At 16 the light would crowd the slab's sides, so it goes and the slab stays plain, as door-closed's. No frame:
 * door-closed sets a smaller slab in `doorFrame`, door-open swings it.
 */
export default defineIcon({
  id: 'door',
  tier: 'standard',
  tags: ['entrance', 'exit', 'entry', 'doorway', 'room', 'portal'],
  category: 'home',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const is16 = stroke / s(1) > 2;
    const panel = roundedRect(...p(PANEL.l, PANEL.t), s(PANEL.r - PANEL.l), s(PANEL.b - PANEL.t), s(PANEL.reach));
    return {
      door: part([
        doorSlab(ctx, SLAB.l, SLAB.r, SLAB.t),
        line(p(FLOOR.l, FLOOR.y), p(FLOOR.r, FLOOR.y)),
        ...(is16 ? [] : [panel]),
        handle(ctx, is16 ? 13.5 : 14.25, is16 ? 13.5 : 14.5),
      ]),
    };
  },
});
