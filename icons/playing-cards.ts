import {
  defineIcon,
  elementGeometry,
  geometry as G,
  part,
  path,
  roundedRect,
  transformPath,
  type Ctx,
  type Vec,
} from '@castalia/dsl';
import { placedHeart } from './hearts.ts';
import { is16 } from './heart-plus.ts';
import { insideOf } from './image.ts';

/** One card (UI units, centreline): 11 by 15.5 with soft corners. */
const CARD = { w: 11, h: 15.5, r: 2 } as const;
/** The front card upright, lower right; the back card the same, tipped 14° anticlockwise, upper left. */
const FRONT: Vec = [15, 13.25];
const BACK = { c: [9, 10.75] as Vec, deg: -14 } as const;

const cardD = ([cx, cy]: Vec): string => {
  const f = G.fmt;
  const { w, h, r } = CARD;
  const [l, t, rr, b] = [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
  return (
    `M${f(l + r)} ${f(t)}L${f(rr - r)} ${f(t)}A${f(r)} ${f(r)} 0 0 1 ${f(rr)} ${f(t + r)}` +
    `L${f(rr)} ${f(b - r)}A${f(r)} ${f(r)} 0 0 1 ${f(rr - r)} ${f(b)}L${f(l + r)} ${f(b)}` +
    `A${f(r)} ${f(r)} 0 0 1 ${f(l)} ${f(b - r)}L${f(l)} ${f(t + r)}A${f(r)} ${f(r)} 0 0 1 ${f(l + r)} ${f(t)}Z`
  );
};

/** The back card cut away inside the front card and for a stroke of air around it, as hearts cuts its back heart. */
function backCard(ctx: Ctx, front: ReturnType<typeof roundedRect>): string {
  const { s, stroke } = ctx;
  const frontSp = elementGeometry(front, ctx.grid)[0]!;
  const inside = insideOf(frontSp);
  const pts = frontSp.segments.flatMap((sg) => G.segSamples(sg, 24) as Vec[]);
  const drop = (q: Vec): boolean => inside(q) || pts.some((t) => Math.hypot(q[0] - t[0], q[1] - t[1]) < 2 * stroke);
  const back = path(
    transformPath(cardD(BACK.c), {
      rotate: BACK.deg,
      about: BACK.c,
      scale: s(1),
    }),
  );
  const kept = elementGeometry(back, ctx.grid).flatMap((sp) => G.removeIntervals(sp, G.insideIntervals(sp, drop)));
  return G.subpathsToD(kept.filter((sp) => G.subpathLength(sp) > stroke));
}

/**
 * Playing cards: two cards fanned, the back one tipped anticlockwise and cut away behind the front one, which
 * carries a small heart (heart.ts's outline at 0.32) from 20 up. No solid.
 */
export default defineIcon({
  id: 'playing-cards',
  tier: 'standard',
  tags: ['cards', 'poker', 'casino', 'deck', 'solitaire', 'game'],
  category: 'gaming',
  parts: (ctx) => {
    const { p, s } = ctx;
    const front = roundedRect(...p(FRONT[0] - CARD.w / 2, FRONT[1] - CARD.h / 2), s(CARD.w), s(CARD.h), s(CARD.r));
    const parts = {
      back: part([path(backCard(ctx, front))]),
      front: part([front]),
    };
    return is16(ctx)
      ? parts
      : {
          ...parts,
          suit: part([path(placedHeart(ctx, 0.32, FRONT), { min: 20 })]),
        };
  },
});
