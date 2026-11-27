import { defineIcon, line, part, path, transformPath, type Ctx, type Element, type Vec } from '@castalia/dsl';

/**
 * eye.ts's lower lid (UI units, copied from its almond: corner to corner through (12, 19)). The closed lid is that
 * curve at `SAG` of its depth (a lid at rest is flatter than an open eye's), its corners lifted to `CORNER_Y` so
 * the lashes have room below and the whole sits on the centre.
 */
const SAG = 0.72;
const CORNER_Y = 8.5;
const LID: readonly [Vec, Vec, Vec, Vec, Vec, Vec, Vec] = [
  [3.1, 12.9],
  [5.1, 16.7],
  [8.3, 19],
  [12, 19],
  [15.7, 19],
  [18.9, 16.7],
  [20.9, 12.9],
];

const up = ([x, y]: Vec): Vec => [x, CORNER_Y + SAG * (y - 12.9)];
const bez = (a: Vec, b: Vec, c: Vec, d: Vec, t: number): Vec => {
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [k[0]! * a[0] + k[1]! * b[0] + k[2]! * c[0] + k[3]! * d[0], k[0]! * a[1] + k[1]! * b[1] + k[2]! * c[1] + k[3]! * d[1]];
};
const tangent = (a: Vec, b: Vec, c: Vec, d: Vec, t: number): Vec => {
  const u = 1 - t;
  const x = 3 * u * u * (b[0] - a[0]) + 6 * u * t * (c[0] - b[0]) + 3 * t * t * (d[0] - c[0]);
  const y = 3 * u * u * (b[1] - a[1]) + 6 * u * t * (c[1] - b[1]) + 3 * t * t * (d[1] - c[1]);
  const l = Math.hypot(x, y);
  return [x / l, y / l];
};

/**
 * Lashes off the lid, halfway between square to it and straight down, at curve parameters `ts` of eye's left half
 * (mirrored for the right; t 1 is the centre, drawn once), `len` long.
 */
function lashes({ p }: Ctx, ts: readonly number[], len: number): Element[] {
  const [a, b, c, d] = LID.slice(0, 4).map(up) as [Vec, Vec, Vec, Vec];
  const out: Element[] = [];
  for (const t of ts) {
    const q = bez(a, b, c, d, t);
    const [tx, ty] = tangent(a, b, c, d, t);
    const n: Vec = [ty, -tx];
    const o: Vec = n[1] < 0 ? [-n[0], -n[1]] : n; // the normal on the outside (below the lid)
    // Lean each lash halfway back towards straight down, so they hang rather than splay.
    const m: Vec = [o[0], o[1] + 1];
    const ml = Math.hypot(m[0], m[1]);
    const nn: Vec = [m[0] / ml, m[1] / ml];
    for (const side of q[0] > 11.9 ? [1] : [1, -1]) {
      const x0 = side === 1 ? q[0] : 24 - q[0];
      const nx = side === 1 ? nn[0] : -nn[0];
      out.push(line(p(x0, q[1]), p(x0 + nx * len, q[1] + nn[1] * len)));
    }
  }
  return out;
}

/**
 * Eye-closed: eye.ts's lower lid, flattened and lifted, as the closed lid, with three short lashes hanging off it (one
 * straight down from the centre, one leaning out on each side). At 16 the lashes run a touch shorter and the side
 * ones sit a little further out. No solid.
 */
export default defineIcon({
  id: 'eye-closed',
  tier: 'standard',
  tags: ['hide', 'hidden', 'closed', 'sleep', 'blink', 'password'],
  category: 'actions',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const small = stroke / s(1) > 2;
    const f = (v: Vec): string => `${v[0]} ${v[1]}`;
    const L = LID.map(up);
    const d = `M${f(L[0]!)}C${f(L[1]!)} ${f(L[2]!)} ${f(L[3]!)}C${f(L[4]!)} ${f(L[5]!)} ${f(L[6]!)}`;
    return {
      lid: part([path(transformPath(d, { scale: s(1) }))], { origin: p(12, 12) }),
      lashes: part(lashes(ctx, small ? [0.42, 1] : [0.45, 1], small ? 3 : 3.25), { origin: p(12, 14) }),
    };
  },
});
