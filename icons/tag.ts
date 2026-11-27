import { circle, defineIcon, dot, part, polygon, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { cutBack, MAIL_BADGE_C } from './mail-open.ts';

/**
 * The price tag (UI units, centrelines), authored along its own axis: `d` runs from the body's centre towards the
 * point, `e` across it. A pentagon 11 wide: the body runs from the floor (`d` −`base`) to the shoulders (`d`
 * `shoulder`), and the sides close to a soft point (reach 2) at `d` `point`, a little sharper than a right angle.
 * The floor corners reach 3.5, the shoulders 2. The string hole sits on the axis `hole` from the centre: a ring
 * of `ring` at 24, a dot of `dot16` at 20 and 16 (a ring there closes up).
 */
export const TAG = { half: 5.5, base: 7, shoulder: 7, point: 13.5, hole: 5.5, ring: 1.5, dot16: 1.5 } as const;

/** Unit axis (towards the point: up and right, 45°) and the unit across it (down and right). */
const U: Vec = [Math.SQRT1_2, -Math.SQRT1_2];
const V: Vec = [Math.SQRT1_2, Math.SQRT1_2];

/** Where a tag goes: its centre `c` (UI units) and scale `f`. */
export interface TagPlace {
  readonly c: Vec;
  readonly f: number;
}
export const TAG_HOME: TagPlace = { c: [11.5, 12.5], f: 1 };

/** The point (UI units) at (`d`, `e`) on the tag's own axes, for a tag at `place`. */
export function tagAt(place: TagPlace, d: number, e: number): Vec {
  const { c, f } = place;
  return [c[0] + (d * U[0] + e * V[0]) * f, c[1] + (d * U[1] + e * V[1]) * f];
}

/** The rulebook's squircle reach ladder (the DSL does not re-export it). */
const LADDER = [1.2, 1.5, 2, 3.5, 4.5, 5] as const;
const onLadder = (n: number): number => LADDER.reduce((a, b) => (Math.abs(b - n) < Math.abs(a - n) ? b : a));

/** The tag's outline: one closed squircle pentagon, starting at the point; `fill` in solid. */
export function tagBody({ p, s }: Ctx, place: TagPlace = TAG_HOME, { fill = false } = {}): Element {
  const { half, base, shoulder, point } = TAG;
  const at = (d: number, e: number, reach: number): [number, number, number] => [
    ...p(...tagAt(place, d, e)),
    s(place.f === 1 ? reach : onLadder(reach * place.f)),
  ];
  return polygon(
    [at(point, 0, 2), at(shoulder, half, 2), at(-base, half, 3.5), at(-base, -half, 3.5), at(shoulder, -half, 2)],
    fill ? { fill: true } : {},
  );
}

/** The string hole: a ring at 24, a dot at 20 and 16; in solid a disc cut out of the filled tag. */
export function tagHole(ctx: Ctx, place: TagPlace = TAG_HOME): Element {
  const { p, s, stroke, solid } = ctx;
  const k = stroke / s(1);
  const c = p(...tagAt(place, TAG.hole, 0));
  if (solid) return circle(c, s(1.75 * place.f), { hole: true });
  // A ring closes up at 20 (and on a scaled tag): there the hole is a dot.
  if (k > 1.6 || place.f < 0.95) return dot(c, s(TAG.dot16 * Math.min(1, place.f + 0.1)));
  return circle(c, s(TAG.ring * place.f));
}

/** The tag at `place`: [outline (`fill` in solid), hole]. */
export function tagElements(ctx: Ctx, place: TagPlace = TAG_HOME): Element[] {
  return [tagBody(ctx, place, { fill: ctx.solid }), tagHole(ctx, place)];
}

/**
 * The badged tag (tag-plus, tag-x): the tag at 0.92, moved up and left (`TAG_BADGED`), with mail-open's corner glyph
 * at `MAIL_BADGE_C` (bottom right, beside the tag's lower long side) and the tag cut back around it with the badge
 * gap. Outline only.
 */
export const TAG_BADGED: TagPlace = { c: [10.25, 11.75], f: 0.92 };
export function badgedTag(ctx: Ctx, glyph: readonly Element[]) {
  const { grid, stroke, p } = ctx;
  const gap = Math.max(grid.badge.gap, stroke);
  return {
    tag: part(cutBack(ctx, tagElements(ctx, TAG_BADGED), glyph, gap), { origin: p(...TAG_BADGED.c) }),
    badge: part([...glyph], { origin: p(...MAIL_BADGE_C) }),
  };
}

/**
 * Tag: a price tag turned 45°, its soft point up and right, with a string hole near the point (a ring at 24, a
 * dot below). The shapes (`tagBody`, `tagHole`, `tagAt`, `badgedTag`) are shared with tag-off, tag-plus, tag-x and
 * tags. Solid: the tag filled, the hole cut as a disc.
 */
export default defineIcon({
  id: 'tag',
  tier: 'standard',
  solid: true,
  tags: ['price', 'label', 'sale', 'discount', 'price tag', 'category'],
  category: 'commerce',
  parts: (ctx) => ({ tag: part(tagElements(ctx), { origin: ctx.p(...tagAt(TAG_HOME, TAG.hole, 0)) }) }),
});
