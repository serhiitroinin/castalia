import { defineIcon, part, path, polygon, transformPath, type Ctx } from '@castalia/dsl';

/** Squircle handle factor: handles run 0.8 of the way from the curve's start to the corner. */
const K = 0.8;

/**
 * Geometry (centrelines, UI units). The screen is tv's landscape squircle (top corners reach 4.5), its
 * bottom corners tighter (3.5) so the open floor ends sooner. The triangle is a soft trigon (play's
 * corner reach 2) standing on the keyline floor with its apex rising into the screen. At 16 the triangle
 * narrows and its apex drops so the screen's ends stay a stroke clear of it; values sit on the 16px snap grid.
 */
function geom({ stroke, s }: Ctx) {
  const small = stroke / s(1) > 2;
  return small
    ? { l: 2.625, r: 21.375, t: 3.375, b: 15.375, rt: 4.5, rb: 3.5, apex: 12.375, base: 20.625, hb: 4.125 }
    : { l: 2.75, r: 21.25, t: 3.25, b: 15.75, rt: 4.5, rb: 3.5, apex: 12.25, base: 21.25, hb: 5 };
}

/**
 * The screen outline with its floor knocked out: it starts where the bottom-left corner meets the floor,
 * runs up and around the screen, and ends where the bottom-right corner meets it, leaving the whole
 * straight run of the floor open for the triangle.
 */
function screen(ctx: Ctx) {
  const { s } = ctx;
  const { l, r, t, b, rt, rb } = geom(ctx);
  const c = (x1: number, y1: number, vx: number, vy: number, x2: number, y2: number) =>
    `C${x1 + K * (vx - x1)} ${y1 + K * (vy - y1)} ${x2 + K * (vx - x2)} ${y2 + K * (vy - y2)} ${x2} ${y2}`;
  const d =
    `M${l + rb} ${b}` +
    c(l + rb, b, l, b, l, b - rb) +
    `V${t + rt}` +
    c(l, t + rt, l, t, l + rt, t) +
    `H${r - rt}` +
    c(r - rt, t, r, t, r, t + rt) +
    `V${b - rb}` +
    c(r, b - rb, r, b, r - rb, b);
  return path(transformPath(d, { scale: s(1) }));
}

/** The soft triangle: apex in the screen, base on the floor keyline, corners reach 2. */
function triangle(ctx: Ctx) {
  const { p, s } = ctx;
  const { apex, base, hb } = geom(ctx);
  return polygon([
    [...p(12, apex), s(2)],
    [...p(12 + hb, base), s(2)],
    [...p(12 - hb, base), s(2)],
  ]);
}

/** AirPlay: a screen whose floor opens around a soft triangle rising into it from below. No solid. */
export default defineIcon({
  id: 'airplay',
  tier: 'standard',
  tags: ['cast', 'mirror', 'stream', 'screen', 'display', 'wireless'],
  category: 'devices',
  parts: (ctx) => ({
    screen: part([screen(ctx)]),
    triangle: part([triangle(ctx)]),
  }),
});
