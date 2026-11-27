import { defineIcon, line, part, polygon, type Ctx, type Element } from '@castalia/dsl';

/**
 * The arrow cursor (UI units, centrelines, tip at 0,0): a head with a vertical left edge 15.5 long and a
 * diagonal right edge out to the wing at (11.5, 11); the wing's foot runs back in to the notch at
 * (5.5, 11), which closes to the left edge's foot. The tail leaves the notch down and right by (3, 6.5).
 * The tip is softened with reach 1.5, wing, notch and foot with 1.2 (joint size), never a hard mitre.
 */
export const POINTER = {
  wing: [11.5, 11],
  notch: [5.5, 11],
  foot: 15.5,
  tail: [3, 6.5],
  reachTip: 1.5,
  reachJoint: 1.2,
} as const;

/** Where to draw the cursor: tip at `x, y`, scale `f` (reaches are not scaled). */
export interface PointerPlace {
  readonly x: number;
  readonly y: number;
  readonly f: number;
}

/** The cursor in its own place: tip at (7, 3), so head and tail sit in the box. */
export const pointerHome: PointerPlace = { x: 7, y: 3, f: 1 };

/** The cursor: head (closed) and tail. Shared by every mouse-pointer-* icon. */
export function pointer(ctx: Ctx, at: PointerPlace = pointerHome): { head: Element; tail: Element } {
  const { p, s } = ctx;
  const { wing, notch, foot, tail, reachTip, reachJoint } = POINTER;
  const q = (x: number, y: number) => p(at.x + x * at.f, at.y + y * at.f);
  const head = polygon([
    [...q(0, 0), s(reachTip)],
    [...q(wing[0], wing[1]), s(reachJoint)],
    [...q(notch[0], notch[1]), s(reachJoint)],
    [...q(0, foot), s(reachJoint)],
  ]);
  const t = line(q(notch[0], notch[1]), q(notch[0] + tail[0], notch[1] + tail[1]));
  return { head, tail: t };
}

/** The cursor as parts (`head`, `tail`), origin at the tip. */
export function pointerParts(ctx: Ctx, at: PointerPlace = pointerHome) {
  const { head, tail } = pointer(ctx, at);
  const origin = ctx.p(at.x, at.y);
  return { head: part([head], { origin }), tail: part([tail], { origin }) };
}

/**
 * Mouse pointer: the arrow cursor, a head with a straight left edge and a tail off its notch.
 * No solid, no motion.
 */
export default defineIcon({
  id: 'mouse-pointer',
  tier: 'standard',
  tags: ['cursor', 'arrow', 'pointer', 'select', 'click', 'mouse'],
  category: 'devices',
  parts: (ctx) => pointerParts(ctx),
});
