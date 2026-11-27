import { defineIcon, line, part, polygon, type Ctx, type Element, type Vec } from '@castalia/dsl';

// ---------------------------------------------------------------------------
// The solids' projection, shared by cube, cylinder, cone, sphere and pyramid.
// One shallow 2:1 view from 30° above: the ground plane is squashed to half its depth, so a circle on it is an
// ellipse half as tall as it is wide and a square turned 45° is a rhombus whose sides climb 1 in 2 (clean
// two-pixel steps at 16). Uprights stay vertical and shrink to cos 30°. Back edges are omitted on every solid.
// ---------------------------------------------------------------------------

/** Depth squash of the ground plane: an ellipse's ry over its rx, a rhombus's slope. */
export const SQUASH = 0.5;
/** Uprights in the view, over their true length (cos 30°). */
export const RISE = Math.sqrt(3) / 2;
/** Corner reach every solid uses on its outline (small, so the 1-in-2 corners stay crisp at 16). */
export const SOLID_REACH = 2;

/** Stroke in UI units (2.25 at 16, 1.8 at 20, 1.5 at 24). */
export const hwUi = ({ hw, s }: Pick<Ctx, 'hw' | 's'>): number => hw / s(1);

const r3 = (n: number): number => Math.round(n * 1000) / 1000;

/**
 * Path data (grid units) for an arc of the ellipse centred on (cx, cy), radii rx / ry (UI units), from parametric
 * angle t0 to t1 in degrees (0 = east, 90 = south: clockwise on screen). One cubic per quarter or less.
 * `move` starts with an M; otherwise the data continues the current subpath.
 */
export function ellipseArc(ctx: Pick<Ctx, 'p'>, cx: number, cy: number, rx: number, ry: number, t0: number, t1: number, move = true): string {
  const { p } = ctx;
  const P = (x: number, y: number): string => p(x, y).map(r3).join(' ');
  const at = (t: number): Vec => [cx + rx * Math.cos(t), cy + ry * Math.sin(t)];
  const a0 = (t0 * Math.PI) / 180;
  const a1 = (t1 * Math.PI) / 180;
  const n = Math.max(1, Math.ceil(Math.abs(t1 - t0) / 90 - 1e-9));
  const d = (a1 - a0) / n;
  const k = (4 / 3) * Math.tan(d / 4);
  let out = move ? `M${P(...at(a0))}` : '';
  for (let i = 0; i < n; i++) {
    const a = a0 + i * d;
    const b = a + d;
    const c1: Vec = [cx + rx * (Math.cos(a) - k * Math.sin(a)), cy + ry * (Math.sin(a) + k * Math.cos(a))];
    const c2: Vec = [cx + rx * (Math.cos(b) + k * Math.sin(b)), cy + ry * (Math.sin(b) - k * Math.cos(b))];
    out += `C${P(...c1)} ${P(...c2)} ${P(...at(b))}`;
  }
  return out;
}

/** A whole ellipse (UI units) as one closed path, starting at 12 o'clock. */
export const ellipseD = (ctx: Pick<Ctx, 'p'>, cx: number, cy: number, rx: number, ry: number): string =>
  `${ellipseArc(ctx, cx, cy, rx, ry, -90, 270)}Z`;

const unit = ([x, y]: Vec): Vec => {
  const l = Math.hypot(x, y);
  return [x / l, y / l];
};

/**
 * Where a squircle corner of reach `reach` at vertex `v` (neighbours `a` and `b`) passes the bisector: the corner
 * curve's midpoint, 0.2·reach·(u1 + u2) from the vertex. An inner edge that meets a rounded outline corner ends
 * here, so it lands on the curve instead of poking past it.
 */
export function cornerMid(v: Vec, a: Vec, b: Vec, reach: number = SOLID_REACH): Vec {
  const u1 = unit([a[0] - v[0], a[1] - v[1]]);
  const u2 = unit([b[0] - v[0], b[1] - v[1]]);
  return [v[0] + 0.2 * reach * (u1[0] + u2[0]), v[1] + 0.2 * reach * (u1[1] + u2[1])];
}

/** `a` moved `d` towards `b` (UI units). */
export const toward = (a: Vec, b: Vec, d: number): Vec => {
  const u = unit([b[0] - a[0], b[1] - a[1]]);
  return [a[0] + u[0] * d, a[1] + u[1] * d];
};

// ---------------------------------------------------------------------------
// The cube.
// ---------------------------------------------------------------------------

/**
 * Where the cube's top and bottom tips put their ink (UI units, from the canvas top and bottom): a pointed form,
 * it may reach a touch past the live area (19.75 ink tall).
 */
const CUBE_INK = { top: 2.125, bottom: 21.875 } as const;

/**
 * The cube's six outline vertices and its front-top corner (UI units), clockwise from the top tip. A true cube
 * in the shared view: the top face is a rhombus of half-width `a` and half-height `a / 2`; the uprights are
 * 1.2247·a long (cos 30° over sin 45°). The vertices move with the stroke so the ink extent stays put.
 */
export function cubePoints(ctx: Pick<Ctx, 'hw' | 's'>) {
  const hw = hwUi(ctx);
  // A tip at reach 2 on a 127° corner sits 0.179·2 inside its vertex.
  const inset = 0.2 * SOLID_REACH * 2 * Math.cos(Math.atan(2));
  const H = CUBE_INK.bottom - CUBE_INK.top - 2 * hw + 2 * inset;
  const a = H / (1 + RISE * Math.SQRT2);
  const e = H - a;
  const top = CUBE_INK.top + hw - inset;
  const T: Vec = [12, top];
  const F: Vec = [12, top + a];
  const L: Vec = [12 - a, top + a / 2];
  const R: Vec = [12 + a, top + a / 2];
  const LL: Vec = [12 - a, top + a / 2 + e];
  const LR: Vec = [12 + a, top + a / 2 + e];
  const B: Vec = [12, top + a + e];
  return { T, R, LR, B, LL, L, F };
}

/**
 * The cube: a squircle hexagon outline (reach 2 at every corner) and the three edges of the front-top corner,
 * each ending on the outline's corner curve. Solid: the hexagon fills and the three edges are cut out, stopping
 * a stroke short of the rim so the faces stay one block.
 */
export function cubeElements(ctx: Ctx): Element[] {
  const { p, s, solid, stroke } = ctx;
  const { T, R, LR, B, LL, L, F } = cubePoints(ctx);
  const v = ([x, y]: Vec) => [...p(x, y), s(SOLID_REACH)] as [number, number, number];
  const ends = [cornerMid(L, T, LL), cornerMid(R, T, LR), cornerMid(B, LR, LL)];
  const pull = solid ? stroke / s(1) : 0;
  return [
    polygon([T, R, LR, B, LL, L].map(v), { fill: true }),
    ...ends.map((q) => line(p(...F), p(...toward(q, F, pull)), solid ? { knock: true } : {})),
  ];
}

/** Cube: an isometric box, three faces showing. Solid: filled block, inner edges cut out. */
export default defineIcon({
  id: 'cube',
  tier: 'standard',
  tags: ['3d', 'box', 'block', 'shape', 'geometry', 'model'],
  category: 'shapes',
  solid: true,
  parts: (ctx) => ({ cube: part(cubeElements(ctx)) }),
});
