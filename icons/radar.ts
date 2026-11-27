import { circle, defineIcon, dot, part, path, type Ctx, type Vec } from '@castalia/dsl';
import { pulse } from './_motion.ts';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24 (1.25 at Display). */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * Radar (UI units, centrelines): circle-plus's scope ring on the circle keyline, whole (a gauge is a partial
 * arc); a sweep line from the rim at half past one (−45°) into the centre, and trailing it anticlockwise a
 * 70° wedge inked solid (chords plus spokes, one path with the line), its rim a stroke clear of the ring, so the
 * sweep reads as a beam, not a needle. A blip lower left on the wedge's radius; from 24 a second blip right of
 * centre. No inner range ring: at 24 it crowds the wedge into a keyhole. Solid: filled scope, sweep and blips
 * cut out. Motion: the blips ping.
 */
export default defineIcon({
  id: 'radar',
  tier: 'standard',
  tags: ['scan', 'detect', 'sonar', 'tracking', 'locate', 'nearby'],
  category: 'devices',
  solid: true,
  parts: (ctx: Ctx) => {
    const { p, s, hw, stroke } = ctx;
    const k = strokeK(ctx);
    const R = 10 - k / 2;
    const lead = -45;
    const span = 70;
    const trail = lead - span;
    const rs = R - 2 * k;
    const at = (deg: number, rad: number): Vec => p(12 + rad * Math.cos((deg * Math.PI) / 180), 12 + rad * Math.sin((deg * Math.PI) / 180));
    const f = (n: number): string => String(Math.round(n * 1000) / 1000);
    const xy = ([x, y]: Vec): string => `${f(x)} ${f(y)}`;
    // The wedge's arc as chords, a stroke or less long, each vertex joined back to the centre: the spokes and
    // chords share their (snapped) vertices, so the slivers between them close up into one solid beam.
    const n = Math.max(3, Math.ceil((s(rs) * span * Math.PI) / 180 / stroke));
    const rim = Array.from({ length: n + 1 }, (_, i) => at(trail + (span * i) / n, rs));
    const spokes = rim.slice(1, -1).map((v) => `M${xy(p(12, 12))}L${xy(v)}`).join('');
    return {
      scope: part([circle(p(12, 12), s(10) - hw, { fill: true })]),
      sweep: part(
        [path(`M${xy(at(lead, R))}L${xy(p(12, 12))}L${xy(at(trail, rs))}${rim.slice(1).map((v) => `L${xy(v)}`).join('')}${spokes}`, { knock: true, direction: 'as-authored' })],
        { origin: p(12, 12) },
      ),
      blip: part([dot(at(125, rs), undefined, { knock: true }), dot(at(15, rs - 1.5 * k), undefined, { knock: true, min: 24 })]),
    };
  },
  motion: { recipes: [pulse(['blip'], 'opacity', 'ping')] },
});
