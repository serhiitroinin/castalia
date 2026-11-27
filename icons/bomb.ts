import { arc, defineIcon, geometry as G, part, path, transformPath, type Ctx, type Vec } from '@castalia/dsl';
import { is16 } from './heart-plus.ts';

/** The round body (UI units, centreline) and the direction its neck points (up and to the right). */
const BODY = { c: [9.5, 14.5] as Vec, r: 7 } as const;
const NECK = { deg: -45, out: 2.25 } as const;
/** The neck's half width: 2.25, or 2.5 at 16 so its sides keep a 16px stroke of air after snapping. */
const neckHalf = (ctx: Ctx): number => (is16(ctx) ? 2.5 : 2.25);
/** The fuse's free end, where the spark flies. */
const SPARK: Vec = [19, 5];

const rad = (d: number): number => (d * Math.PI) / 180;
const along = (c: Vec, deg: number, r: number): Vec => [c[0] + r * Math.cos(rad(deg)), c[1] + r * Math.sin(rad(deg))];

/**
 * Body and neck as one outline (UI units): round the body clockwise from where the neck's far side leaves it to
 * where its near side joins, then out along the neck, across its cap and back.
 */
function bodyD(half: number): string {
  const f = G.fmt;
  const { c, r } = BODY;
  const off = (Math.asin(half / r) * 180) / Math.PI;
  const a0 = NECK.deg + off;
  const a1 = NECK.deg - off + 360;
  const [x0, y0] = along(c, a0, r);
  const [x1, y1] = along(c, a1, r);
  const reach = Math.sqrt(r * r - half * half) + NECK.out;
  const [ux, uy] = [Math.cos(rad(NECK.deg)), Math.sin(rad(NECK.deg))];
  const [nx, ny] = [-uy, ux];
  const cap = (side: number): Vec => [c[0] + reach * ux + side * half * nx, c[1] + reach * uy + side * half * ny];
  const [l, rr] = [cap(-1), cap(1)];
  return (
    `M${f(x0)} ${f(y0)}A${f(r)} ${f(r)} 0 1 1 ${f(x1)} ${f(y1)}` + `L${f(l[0])} ${f(l[1])}L${f(rr[0])} ${f(rr[1])}Z`
  );
}

/** The fuse (UI units): from the middle of the neck's cap, a short S-curve out to the spark. */
function fuseD(half: number): string {
  const f = G.fmt;
  const { c, r } = BODY;
  const from = along(c, NECK.deg, Math.sqrt(r * r - half * half) + NECK.out);
  return `M${f(from[0])} ${f(from[1])}C${f(from[0] + 0.5)} ${f(from[1] - 2.5)} ${f(SPARK[0] - 2.5)} ${f(SPARK[1] + 1.5)} ${f(SPARK[0])} ${f(SPARK[1])}`;
}

/** The spark: three short rays fanning up and right from just beyond the fuse's end. */
function sparkD(): string {
  const f = G.fmt;
  return [-100, -45, 10]
    .map((deg) => {
      const a = along(SPARK, deg, 1.5);
      const b = along(SPARK, deg, 2.75);
      return `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`;
    })
    .join('');
}

/**
 * Bomb: a round cartoon bomb with its neck turned up and to the right, a curling fuse and, from 20 up, a spark of
 * three rays; from 24 the house highlight sits inside the body, upper left. Solid: filled body, highlight cut out.
 */
export default defineIcon({
  id: 'bomb',
  tier: 'standard',
  tags: ['explosive', 'blast', 'danger', 'explode', 'game', 'boom'],
  category: 'gaming',
  solid: true,
  parts: (ctx: Ctx) => {
    const { p, s, solid } = ctx;
    const sc = { scale: s(1) };
    const els = [
      path(transformPath(bodyD(neckHalf(ctx)), sc), { fill: true }),
      path(transformPath(fuseD(neckHalf(ctx)), sc)),
    ];
    const body = part([...els, arc(p(...BODY.c), s(BODY.r - 3), 200, 250, { knock: solid, min: 24 })]);
    return is16(ctx) ? { body } : { body, spark: part([path(transformPath(sparkD(), sc), { min: 20 })]) };
  },
});
