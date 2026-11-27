import { circle, defineIcon, dot, part, path, type Ctx, type Vec } from '@castalia/dsl';

/** Stroke in UI units (2.25 at 16, 1.8 at 20, 1.5 at 24). */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

const f = (v: number): string => String(Math.round(v * 1000) / 1000);

/**
 * The galaxy (UI units, centrelines): a core ring of radius `core` (a dot at 16) and two arms, logarithmic spirals that leave the
 * core on opposite sides and wind clockwise outward through `sweep` degrees to radius `outer` (ink on the circle
 * keyline). At 16 the arms wind less so the gap between an arm and the other arm's root stays over a stroke.
 */
const SIZES = {
  ui: { core: 2.25, sweep: 230 },
  ui16: { core: 1.5, sweep: 240 },
} as const;

/** One arm as cubic path data (grid units): r grows exponentially with the angle, cubics fitted every 20°. */
function armD({ p }: Ctx, c: Vec, r0: number, r1: number, phase: number, sweep: number): string {
  const span = (sweep * Math.PI) / 180;
  const b = Math.log(r1 / r0) / span;
  const at = (t: number): { pt: Vec; d: Vec } => {
    const r = r0 * Math.exp(b * t);
    const a = phase + t;
    const [co, si] = [Math.cos(a), Math.sin(a)];
    return { pt: [c[0] + r * co, c[1] + r * si], d: [r * (b * co - si), r * (b * si + co)] };
  };
  const n = Math.ceil(sweep / 20);
  const h = span / n;
  const P = (v: Vec): string => p(v[0], v[1]).map(f).join(' ');
  let prev = at(0);
  let out = `M${P(prev.pt)}`;
  for (let i = 1; i <= n; i++) {
    const next = at(i * h);
    const c1: Vec = [prev.pt[0] + (prev.d[0] * h) / 3, prev.pt[1] + (prev.d[1] * h) / 3];
    const c2: Vec = [next.pt[0] - (next.d[0] * h) / 3, next.pt[1] - (next.d[1] * h) / 3];
    out += `C${P(c1)} ${P(c2)} ${P(next.pt)}`;
    prev = next;
  }
  return out;
}

/**
 * Galaxy: a small core with two spiral arms winding out from opposite sides, and from 24 two stars in the open
 * corners. Distinct from spiral (one continuous coil from the centre). No solid.
 */
export default defineIcon({
  id: 'galaxy',
  tier: 'standard',
  tags: ['space', 'milky way', 'cosmos', 'universe', 'astronomy', 'stars'],
  category: 'science',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const { core, sweep } = k > 2 ? SIZES.ui16 : SIZES.ui;
    const C: Vec = [12, 12];
    const outer = 10 - k / 2;
    // Each arm leaves the core a stroke of air out from its rim; the phase is where it starts (radians, 0 = east,
    // clockwise).
    const small = k > 2;
    const r0 = small ? core + 1.75 * k : core + 2 * k;
    const arms = [Math.PI, 0].map((phase) => path(armD(ctx, C, r0, outer, phase, sweep)));
    return {
      arms: part(arms, { origin: p(...C) }),
      core: part([small ? dot(p(...C), s(core)) : circle(p(...C), s(core))]),
      stars: part([dot(p(4.5, 5), undefined, { min: 24 }), dot(p(19.5, 19), undefined, { min: 24 })]),
    };
  },
});
