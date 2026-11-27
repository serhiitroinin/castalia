import { defineIcon, part, path, polygon, polyline, transformPath, type Ctx, type Element } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The storefront (UI units, centrelines). The awning: a flat top (x `al`–`ar` at `t`) flaring out to the full width
 * at `a`, its hem three shallow scallops (circular arcs of radius `sr`). Below it the shop: walls `wl`/`wr` hanging
 * from the hem down to the floor `b`; a door (x `dl`–`dr`, top `dt`) standing on the floor at the right, a window
 * (x `nl`–`nr`, y `nt`–`nb`) to its left, each a stroke of air clear of its neighbours. 20 and 16: no window (no
 * room), the door moves to the middle.
 */
export const STORE = {
  l: 2.75, r: 21.25, al: 4.25, ar: 19.75, t: 3.75, a: 8, sr: 3.25, n: 3,
  wl: 3.75, wr: 20.25, b: 20.25,
  dl: 12.75, dr: 17.25, dt: 13, nl: 6.75, nr: 9.75, nt: 12.25, nb: 16.25,
} as const;

/** The awning's top, hem line and scallop radius at this size: 16 sets it higher and shallower, for the door. */
interface Awning {
  readonly t: number;
  readonly a: number;
  readonly sr: number;
}
const awningAt = (k: number): Awning => (k > 2 ? { t: 3, a: 7, sr: 4 } : { t: STORE.t, a: STORE.a, sr: STORE.sr });

/** The scallops' circle: half-chord `h`, and how far the centre sits above the hem line. */
function scallop(g: Awning) {
  const h = (STORE.r - STORE.l) / STORE.n / 2;
  return { h, up: Math.sqrt(g.sr ** 2 - h ** 2) };
}

/** The hem's y (UI units) at `x`, `dy` below the drawn hem. */
function hemY(g: Awning, x: number, dy = 0): number {
  const { h, up } = scallop(g);
  const i = Math.min(STORE.n - 1, Math.max(0, Math.floor((x - STORE.l) / (2 * h))));
  const cx = STORE.l + h * (2 * i + 1);
  return g.a - up + Math.sqrt(g.sr ** 2 - (x - cx) ** 2) + dy;
}

/** The scallops as SVG arcs from x `x1` back to `x0` (right to left), `dy` below the hem, in UI units. */
function hemArcs(g: Awning, x0: number, x1: number, dy: number): string {
  const { h } = scallop(g);
  const r = g.sr;
  const xs = [x1];
  for (let i = STORE.n - 1; i >= 1; i--) {
    const x = STORE.l + 2 * h * i;
    if (x < x1 && x > x0) xs.push(x);
  }
  xs.push(x0);
  return xs
    .slice(1)
    .map((x) => `A${r} ${r} 0 0 1 ${x} ${hemY(g, x, dy)}`)
    .join('');
}

/** The awning, one closed outline: flat top, flared sides, scalloped hem; `fill` in solid. */
function awning(ctx: Ctx, g: Awning, fill: boolean): Element {
  const { l, r, al, ar } = STORE;
  const d = `M${al} ${g.t}H${ar}L${r} ${g.a}${hemArcs(g, l, r, 0)}Z`;
  return path(transformPath(d, { scale: ctx.s(1) }), fill ? { fill: true } : {});
}

/**
 * Store: a shopfront under a scalloped awning, a door at the right and a window at the left (the door alone, in
 * the middle, at 20 and 16). Solid: the awning filled, the shop below it kept as outline (a filled shop would need
 * a stroke of air under the scallops and a stroke of fill over the door, and the door has no room left for that).
 */
export default defineIcon({
  id: 'store',
  tier: 'rich',
  solid: true,
  tags: ['shop', 'storefront', 'retail', 'market', 'business', 'shopping'],
  category: 'commerce',
  parts: (ctx) => {
    const { p, s, solid } = ctx;
    const k = strokeK(ctx);
    const { wl, wr, b, nl, nr, nt, nb } = STORE;
    const g = awningAt(k);
    const [dl, dr] = k > 1.6 ? [9.75, 14.25] : [STORE.dl, STORE.dr];
    // The door's top keeps two strokes clear of the hem's lowest point.
    const low = g.a + g.sr - scallop(g).up;
    const dt = Math.max(STORE.dt, low + 2 * k + 0.25);
    const r = (x: number, y: number): [number, number, number] => [...p(x, y), s(1.2)];
    // Walls hanging from the hem and the floor, the door a notch in the floor (as home's); the window at 24.
    const shop: Element[] = [
      polyline([p(wl, hemY(g, wl)), r(wl, b), p(dl, b), r(dl, dt), r(dr, dt), p(dr, b), r(wr, b), p(wr, hemY(g, wr))]),
      polygon([r(nl, nt), r(nr, nt), r(nr, nb), r(nl, nb)], { min: 24 }),
    ];
    return {
      awning: part([awning(ctx, g, solid)], { origin: p(12, g.t) }),
      shop: part(shop, { origin: p(12, b) }),
    };
  },
});
