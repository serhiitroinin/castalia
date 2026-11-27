import { defineIcon, dot, part, path, transformPath, type Ctx } from '@castalia/dsl';

/** Stroke in UI units (2.25 at 16, 1.8 at 20, 1.5 at 24). */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

const f = (v: number): string => String(Math.round(v * 1000) / 1000);

/**
 * Path data (UI units) for an annular sector round (cx, cy) between radii `ri` and `ro`, centred on bearing `mid`
 * (degrees, 0 = east, clockwise) and `span` degrees wide, its four corners softened with a reach of `q`.
 */
export function bladeD(cx: number, cy: number, ri: number, ro: number, mid: number, span: number, q: number): string {
  const rad = (d: number): number => (d * Math.PI) / 180;
  const pt = (r: number, a: number): [number, number] => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const a0 = rad(mid - span / 2);
  const a1 = rad(mid + span / 2);
  const P = (v: [number, number]): string => `${f(v[0])} ${f(v[1])}`;
  // Corner curve: from a point `q` along one edge to a point `q` along the other, handles 0.8 of the way in.
  const C = (from: [number, number], v: [number, number], to: [number, number]): string => {
    const c1: [number, number] = [from[0] + (v[0] - from[0]) * 0.8, from[1] + (v[1] - from[1]) * 0.8];
    const c2: [number, number] = [to[0] + (v[0] - to[0]) * 0.8, to[1] + (v[1] - to[1]) * 0.8];
    return `C${P(c1)} ${P(c2)} ${P(to)}`;
  };
  const dOut = q / ro;
  const dIn = q / ri;
  return [
    `M${P(pt(ri + q, a0))}`,
    `L${P(pt(ro - q, a0))}`,
    C(pt(ro - q, a0), pt(ro, a0), pt(ro, a0 + dOut)),
    `A${f(ro)} ${f(ro)} 0 0 1 ${P(pt(ro, a1 - dOut))}`,
    C(pt(ro, a1 - dOut), pt(ro, a1), pt(ro - q, a1)),
    `L${P(pt(ri + q, a1))}`,
    C(pt(ri + q, a1), pt(ri, a1), pt(ri, a1 - dIn)),
    `A${f(ri)} ${f(ri)} 0 0 0 ${P(pt(ri, a0 + dIn))}`,
    C(pt(ri, a0 + dIn), pt(ri, a0), pt(ri + q, a0)),
    'Z',
  ].join('');
}

/** Bearings of the three blades (degrees, 0 = east, clockwise): upper left, upper right, straight down. */
export const TREFOIL = [-150, -30, 90] as const;

/**
 * The trefoil (UI units, centrelines): blades 60° wide from `ri` to the circle keyline, round a centre dot of
 * radius `hub`, with a stroke of air between the dot and the blades' inner edges.
 */
const SIZES = { ui: { ri: 3.75, hub: 1.5 }, ui16: { ri: 4.5, hub: 1.125 } } as const;

/** Radiation: the trefoil, three 60° blades round a centre dot. No solid. */
export default defineIcon({
  id: 'radiation',
  tier: 'standard',
  tags: ['radioactive', 'nuclear', 'hazard', 'atomic', 'danger', 'trefoil'],
  category: 'science',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const { ri, hub } = k > 2 ? SIZES.ui16 : SIZES.ui;
    const ro = 10 - k / 2;
    return {
      blades: part(
        TREFOIL.map((mid) => path(transformPath(bladeD(12, 12, ri, ro, mid, 60, 1.2), { scale: s(1) }))),
        { origin: p(12, 12) },
      ),
      hub: part([dot(p(12, 12), s(hub))]),
    };
  },
});
