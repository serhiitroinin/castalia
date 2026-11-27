import {
  defineIcon,
  elementGeometry,
  geometry as G,
  part,
  path,
  type Ctx,
  type Element,
  type Vec,
} from '@castalia/dsl';
import { is16 } from './heart-plus.ts';
import { insideOf } from './image.ts';
import { swordElements, swordPoint, type SwordShape } from './sword.ts';

/**
 * Crossed swords are shorter than sword's and cross 7 above their guards (u 0 is the crossing, at 12 12): each guard
 * lies alongside the other sword's blade, so it must sit well clear of it, and the guards are a little shorter so
 * they keep apart side by side.
 */
const CROSSED: SwordShape = {
  tip: -10,
  shoulder: -6.75,
  guard: 7,
  guardHalf: 3,
  grip: 10.25,
  pommel: 11.5,
  pommelR: 1.25,
};
/**
 * At 16 the swords are simplified for the pixel grid: single-stroke blades reaching a little further, no pommels,
 * and each grip ending level with its guard's tips (both at u + v = 10), so the diagonal ends share snapping
 * anchors instead of crowding into neighbouring pixels.
 */
const CROSSED16: SwordShape = { ...CROSSED, tip: -11, grip: 10 };

/** The back sword's pieces with the hidden stretches removed; stubs shorter than a stroke are dropped too. */
function cutBehind(ctx: Ctx, el: Element, drop: (q: Vec) => boolean): Element[] {
  const kept = elementGeometry(el, ctx.grid)
    .flatMap((sp) => {
      const iv = G.insideIntervals(sp, drop);
      return iv.length ? G.removeIntervals(sp, iv) : [sp];
    })
    .filter((sp) => G.subpathLength(sp) > ctx.stroke);
  return kept.length ? [path(G.subpathsToD(kept))] : [];
}

/** Drop test for the back sword: inside the front blade, or within a stroke of air of any front ink. */
function behind(
  ctx: Ctx,
  front: readonly Element[],
  blade: Element,
  pommel: { c: Vec; r: number },
): (q: Vec) => boolean {
  const { stroke, hw } = ctx;
  const outline = elementGeometry(blade, ctx.grid)[0]!;
  const inBlade = outline.closed || outline.segments.length > 1 ? insideOf(outline) : () => false;
  const pts: Vec[] = front
    .flatMap((el) => elementGeometry(el, ctx.grid))
    .flatMap((sp) => sp.segments.flatMap((sg) => G.segSamples(sg, 24) as Vec[]));
  const clear = 2 * stroke;
  return (q) =>
    inBlade(q) ||
    (pommel.r > 0 && Math.hypot(q[0] - pommel.c[0], q[1] - pommel.c[1]) < pommel.r + hw + stroke + hw) ||
    pts.some((t) => Math.hypot(q[0] - t[0], q[1] - t[1]) < clear);
}

/**
 * Swords: two of sword's swords crossed in an X, points up, hilts down. The one pointing upper right lies in front;
 * the other is cut away where it passes under, a stroke of air either side, so the crossing reads without a knot
 * of ink. At 16 the blades become single strokes and the pommels go. No solid.
 */
export default defineIcon({
  id: 'swords',
  tier: 'rich',
  tags: ['battle', 'fight', 'combat', 'weapons', 'duel', 'war'],
  category: 'gaming',
  parts: (ctx) => {
    const { p, s } = ctx;
    const small = is16(ctx);
    const shape = small ? CROSSED16 : CROSSED;
    const front = swordElements(ctx, 45, shape, { thin: small });
    const back = swordElements(ctx, -45, shape, { thin: small });
    const frontEls = [front.blade, front.guard, front.grip];
    const drop = behind(ctx, frontEls, front.blade, {
      c: p(...swordPoint(45, 0, shape.pommel)),
      r: small ? 0 : s(shape.pommelR),
    });
    const cut = [back.blade, back.guard, back.grip].flatMap((el) => cutBehind(ctx, el, drop));
    return {
      back: part(small ? cut : [...cut, back.pommel]),
      front: part(small ? frontEls : [...frontEls, front.pommel]),
    };
  },
});
