import {
  arc,
  defineIcon,
  dot,
  elementGeometry,
  geometry as G,
  line,
  part,
  path,
  transformPath,
  type Ctx,
  type Element,
  type Subpath,
  type Vec,
} from '@castalia/dsl';
import { pop } from './_motion.ts';
import { insideOf } from './image.ts';
import { cutBack } from './mail-open.ts';

export type P = readonly [number, number];
export interface Lobe {
  readonly c: P;
  readonly r: number;
}

/** Three lobes (UI units): a small one left, a tall one top, a mid one right; bottoms level at y 18. */
export const LOBES: readonly [Lobe, Lobe, Lobe] = [
  { c: [7.25, 14], r: 4 },
  { c: [12, 10.25], r: 5.75 },
  { c: [17, 14], r: 4 },
];
/** Centre of the lobes' box (x 3.25–20.75, y 4.5–18): where `HOME` puts it. */
export const BOX_C: P = [12, 11.25];

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
export const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);
/** True at 16px. */
export const is16 = (ctx: Ctx): boolean => strokeK(ctx) > 2;
/**
 * Concave joins between lobes are rounded with this fillet, so the outline is one smooth curve. 16px (stroke
 * 2.25) tightens the joins so the lobes still read.
 */
export const filletR = (k: number): number => (k > 2 ? 1.25 : 2.5);

export const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
export const len = (v: P): number => Math.hypot(v[0], v[1]);
export const at = (l: Lobe, deg: number): P => [
  l.c[0] + l.r * Math.cos((deg * Math.PI) / 180),
  l.c[1] + l.r * Math.sin((deg * Math.PI) / 180),
];
const angle = (l: Lobe, q: P): number => (Math.atan2(q[1] - l.c[1], q[0] - l.c[0]) * 180) / Math.PI;
export const n = (x: number): string => String(Math.round(x * 1000) / 1000);

/** Fillet circle tangent to both lobes from outside, in the notch above them; returns the two tangent points. */
export function fillet(a: Lobe, b: Lobe, r: number): { ta: P; tb: P } {
  const ra = a.r + r;
  const rb = b.r + r;
  const d = len(sub(b.c, a.c));
  const x = (d * d + ra * ra - rb * rb) / (2 * d);
  const h = Math.sqrt(ra * ra - x * x);
  const u: P = [(b.c[0] - a.c[0]) / d, (b.c[1] - a.c[1]) / d];
  const base: P = [a.c[0] + u[0] * x, a.c[1] + u[1] * x];
  const f1: P = [base[0] - u[1] * h, base[1] + u[0] * h];
  const f2: P = [base[0] + u[1] * h, base[1] - u[0] * h];
  const f = f1[1] < f2[1] ? f1 : f2;
  const toward = (l: Lobe): P => {
    const v = sub(f, l.c);
    const m = len(v);
    return [l.c[0] + (v[0] / m) * l.r, l.c[1] + (v[1] / m) * l.r];
  };
  return { ta: toward(a), tb: toward(b) };
}

/** Distance from point q to segment ab. */
export function segDist(q: P, a: P, b: P): number {
  const ab = sub(b, a);
  const l2 = ab[0] ** 2 + ab[1] ** 2;
  if (l2 === 0) return len(sub(q, a));
  const t = Math.max(0, Math.min(1, ((q[0] - a[0]) * ab[0] + (q[1] - a[1]) * ab[1]) / l2));
  return len(sub(q, [a[0] + ab[0] * t, a[1] + ab[1] * t]));
}

/** Where a cloud sits: its box centre `c` and scale `f` (UI units). */
export interface Place {
  readonly c: P;
  readonly f: number;
}
/** cloud-download's cloud, as drawn there (box y 4.5–18). */
export const HOME: Place = { c: BOX_C, f: 1 };
/** The cloud icon's cloud: HOME moved down 0.75 so the box is centred on the canvas (y 5.25–18.75). */
export const CENTRED: Place = { c: [12, 12], f: 1 };

/** The three lobes and the fillet radius for a placement, UI units. */
export function lobesAt({ c, f }: Place, k: number): { lobes: [Lobe, Lobe, Lobe]; fr: number } {
  const q = ([x, y]: P): P => [c[0] + (x - BOX_C[0]) * f, c[1] + (y - BOX_C[1]) * f];
  const [a, b, d] = LOBES.map((l) => ({ c: q(l.c), r: l.r * f }));
  return { lobes: [a!, b!, d!], fr: filletR(k) * f };
}

const arcTo = (l: Lobe, from: P, to: P, sweep: 0 | 1, r = l.r): string => {
  let span = angle(l, to) - angle(l, from);
  if (sweep) span = ((span % 360) + 360) % 360;
  else span = ((-span % 360) + 360) % 360;
  return `A${n(r)} ${n(r)} 0 ${span > 180 ? 1 : 0} ${sweep} ${n(to[0])} ${n(to[1])}`;
};

/**
 * The cloud outline open at the bottom (UI units): from the left lobe over the top to the right lobe. Each end
 * runs as far round its lobe as it can while `clear` holds, walking up from the lobe's bottom, so whatever drops
 * out of the cloud (cloud-download's arrow, rain) keeps its gap at every size.
 */
export function openCloudD(k: number, clear: (q: P) => boolean, place: Place = HOME): string {
  const { lobes, fr } = lobesAt(place, k);
  const [l1, l2, l3] = lobes;
  const j12 = fillet(l1, l2, fr);
  const j23 = fillet(l2, l3, fr);
  // Left end: walk clockwise from the bottom of lobe 1 until clear; right end: anticlockwise from the bottom of lobe 3.
  let a1 = 90;
  while (!clear(at(l1, a1)) && a1 < 200) a1 += 1;
  let a3 = 90;
  while (!clear(at(l3, a3)) && a3 > -20) a3 -= 1;
  const s1 = at(l1, a1);
  const e3 = at(l3, a3);
  return [
    `M${n(s1[0])} ${n(s1[1])}`,
    arcTo(l1, s1, j12.ta, 1),
    `A${n(fr)} ${n(fr)} 0 0 0 ${n(j12.tb[0])} ${n(j12.tb[1])}`,
    arcTo(l2, j12.tb, j23.ta, 1),
    `A${n(fr)} ${n(fr)} 0 0 0 ${n(j23.tb[0])} ${n(j23.tb[1])}`,
    arcTo(l3, j23.tb, e3, 1),
  ].join('');
}

/** The closed cloud (UI units): the open outline's lobes run down to their bottoms and closed along a flat floor. */
export function closedCloudD(k: number, place: Place = CENTRED): string {
  const { lobes, fr } = lobesAt(place, k);
  const [l1, l2, l3] = lobes;
  const j12 = fillet(l1, l2, fr);
  const j23 = fillet(l2, l3, fr);
  const b1: P = [l1.c[0], l1.c[1] + l1.r];
  const b3: P = [l3.c[0], l3.c[1] + l3.r];
  return [
    `M${n(b1[0])} ${n(b1[1])}`,
    arcTo(l1, b1, j12.ta, 1),
    `A${n(fr)} ${n(fr)} 0 0 0 ${n(j12.tb[0])} ${n(j12.tb[1])}`,
    arcTo(l2, j12.tb, j23.ta, 1),
    `A${n(fr)} ${n(fr)} 0 0 0 ${n(j23.tb[0])} ${n(j23.tb[1])}`,
    arcTo(l3, j23.tb, b3, 1),
    'Z',
  ].join('');
}

/** The closed cloud as an element (`fill` for the solid). */
export function cloudShape(ctx: Ctx, place: Place = CENTRED, options: { fill?: boolean } = {}): Element {
  return path(transformPath(closedCloudD(strokeK(ctx), place), { scale: ctx.s(1) }), options);
}

/**
 * The house highlight on the tall lobe, upper left (60° of arc two strokes in from the rim), from 24px; knocked out
 * in solid.
 */
export function cloudHighlight(ctx: Ctx, place: Place = CENTRED): Element {
  const { lobes } = lobesAt(place, strokeK(ctx));
  const l = lobes[1];
  return arc(ctx.p(...l.c), ctx.s(l.r - 3), 195, 255, { knock: true, min: 24 });
}

/** A mark falling out of a cloud (UI units): a stroke from `a` to `b` (a dot when they meet), ink radius `r` (default half the stroke). */
export interface Mark {
  readonly a: P;
  readonly b: P;
  readonly r?: number;
}

/** The marks as elements: lines, or dots where a mark has no length. */
export function markElements(ctx: Ctx, marks: readonly Mark[]): Element[] {
  const { p, s } = ctx;
  return marks.map((m) =>
    m.a[0] === m.b[0] && m.a[1] === m.b[1] ? dot(p(...m.a), m.r === undefined ? undefined : s(m.r)) : line(p(...m.a), p(...m.b)),
  );
}

/**
 * The open cloud over marks that fall out of it (rain, snow, fog, a bolt): `place` (default `HIGH`, HOME lifted 2 so
 * the marks have room below), its ends cut back one stroke of ink (plus a quarter unit) clear of every mark, as
 * cloud-download's ends clear its arrow. `extra` are drawn marks that are not simple strokes (the bolt), with the
 * segments they are cleared by.
 */
export const HIGH: Place = { c: [12, 9.25], f: 1 };
export function fallingFrom(
  ctx: Ctx,
  marks: readonly Mark[],
  extra: { els: readonly Element[]; guard: readonly Mark[] } = { els: [], guard: [] },
  place: Place = HIGH,
) {
  const k = strokeK(ctx);
  const guard = [...marks, ...extra.guard];
  const clear = (q: P): boolean => guard.every((m) => segDist(q, m.a, m.b) >= (m.r ?? k / 2) + 1.5 * k + 0.25);
  const { lobes } = lobesAt(place, k);
  return {
    cloud: part([path(transformPath(openCloudD(k, clear, place), { scale: ctx.s(1) }))], { origin: ctx.p(...lobes[1].c) }),
    fall: part([...markElements(ctx, marks), ...extra.els]),
  };
}

/** Centreline samples (grid units) of `els` with their ink radius. */
function inkSamples({ grid, stroke }: Ctx, els: readonly Element[]): { q: Vec; r: number }[] {
  const out: { q: Vec; r: number }[] = [];
  for (const el of els) {
    if (el.kind === 'dot') {
      out.push({ q: el.c, r: el.r ?? grid.dot });
      continue;
    }
    for (const sp of elementGeometry(el, grid)) {
      const L = G.subpathLength(sp);
      const k = Math.max(2, Math.ceil(L / (0.1 * grid.scale)));
      for (let i = 0; i <= k; i++) out.push({ q: G.subpathPointAt(sp, (i / k) * L), r: stroke / 2 });
    }
  }
  return out;
}

/**
 * Solid: the filled closed `outline` notched round `guard` (a stroke of gap, or the badge gap where wider), along
 * the clearance line traced round the guard from `origin`, as mail-open's `badgedMail`.
 */
export function notched(ctx: Ctx, outline: Element, guard: readonly Element[], origin: Vec, gap: number): Element {
  const { grid, stroke, p } = ctx;
  const R = gap + stroke;
  const samples = inkSamples(ctx, guard).map(({ q, r }) => ({ q, R: R + r - stroke / 2 }));
  const near = (q: Vec): boolean => samples.some((m) => G.dist(q, m.q) < m.R);
  const [sp] = elementGeometry(outline, grid);
  const cuts = G.insideIntervals(sp!, near);
  // Nothing within reach (the guard sits clear of the outline at this size): the plain fill.
  if (cuts.length === 0) return path(G.subpathToD(sp!), { fill: true });
  const pieces = G.removeIntervals(sp!, cuts);
  // A cut across the path's start leaves two pieces: rejoin them round the start.
  const open: Subpath =
    pieces.length === 2 ? { closed: false, segments: [...pieces[1]!.segments, ...pieces[0]!.segments] } : pieces[0]!;
  const c = p(...origin);
  // The clearance line is star-shaped about the badge centre: its radius along each ray.
  const rho = (t: number): Vec => {
    const u: Vec = [Math.cos(t), Math.sin(t)];
    let lo = 0;
    let hi = 4 * R + ctx.s(6);
    for (let i = 0; i < 40; i++) {
      const m = (lo + hi) / 2;
      if (near(G.add(c, G.mul(u, m)))) lo = m;
      else hi = m;
    }
    return G.add(c, G.mul(u, (lo + hi) / 2));
  };
  const a = G.subpathStart(open);
  const b = G.subpathEnd(open);
  const ang = (q: Vec): number => Math.atan2(q[1] - c[1], q[0] - c[0]);
  const t0 = ang(b);
  let ccw = ang(a) - t0;
  while (ccw <= 0) ccw += 2 * Math.PI;
  // From the end back to the start round the side that lies inside the outline.
  const inside = insideOf(sp!);
  const span = inside(rho(t0 + ccw / 2)) ? ccw : ccw - 2 * Math.PI;
  // 1° steps keep each chord under the min-gap lint's floor, so the curve is not read as strokes.
  const steps = Math.max(4, Math.ceil(Math.abs(span) / (Math.PI / 180)));
  let d = G.subpathToD(open);
  for (let i = 1; i < steps; i++) {
    const q = rho(t0 + (span * i) / steps);
    d += `L${G.fmt(q[0])} ${G.fmt(q[1])}`;
  }
  return path(`${d}Z`, { fill: true });
}

/** The front cloud of a pair (cloud-sun, cloud-moon, cloudy): three quarters size, low right. */
export const FRONT: Place = { c: [14.5, 16.1], f: 0.75 };

/**
 * `els` behind the closed cloud at `place`: every stretch inside the cloud, or within a stroke of ink of its
 * outline, is cut away. `whole` elements (rays) are kept only when nothing of them is cut.
 */
export function behindCloud(ctx: Ctx, els: readonly Element[], place: Place, whole: readonly Element[] = []): Element[] {
  const { grid, stroke } = ctx;
  const [outline] = elementGeometry(cloudShape(ctx, place), grid);
  const inside = insideOf(outline!);
  const rim = inkSamples(ctx, [cloudShape(ctx, place)]);
  const hidden = (q: Vec, r: number): boolean => inside(q) || rim.some((m) => G.dist(q, m.q) < r + stroke + m.r);
  const cutOf = (el: Element) => {
    const sps = elementGeometry(el, grid);
    const r = el.kind === 'dot' ? (el.r ?? grid.dot) : stroke / 2;
    return { sps, cuts: sps.map((sp) => G.insideIntervals(sp, (q) => hidden(q, r))) };
  };
  const out: Element[] = [];
  for (const el of whole) if (cutOf(el).cuts.every((c) => c.length === 0)) out.push(el);
  for (const el of els) {
    const { sps, cuts } = cutOf(el);
    if (cuts.every((c) => c.length === 0)) {
      out.push(el);
      continue;
    }
    const kept = sps.flatMap((sp, i) => (cuts[i]!.length ? G.removeIntervals(sp, cuts[i]!) : [sp]));
    const { fill: _f, ...options } = el.options;
    if (kept.length) out.push(path(G.subpathsToD(kept), options));
  }
  return out;
}

/** Corner badge centre (UI units): mail-open's `MAIL_BADGE_C`, over the cloud's lower-right lobe. */
export const CLOUD_BADGE_C: Vec = [19.25, 19.25];
/** The badged cloud: shrunk a little and moved up-left, so the badge takes the right lobe's foot, not the lobe. */
export const BADGED: Place = { c: [11.25, 10.5], f: 0.9 };

/**
 * The cloud with a corner modifier (`glyph`, drawn bottom right), as mail-open's `badgedMail`: the outline (and the
 * highlight) cut back wherever they come within the badge gap (a stroke at 16, where that is wider) of the glyph's
 * ink, stubs dropped. Solid: the filled cloud notched along the same clearance line, the highlight knocked out,
 * the glyph drawn as lines in the notch. The anchor for every badged cloud-* icon.
 */
export function badgedCloud(ctx: Ctx, glyph: readonly Element[], origin: Vec = CLOUD_BADGE_C, place: Place = BADGED) {
  const { grid, stroke, p } = ctx;
  const gap = Math.max(grid.badge.gap, stroke);
  const badge = part([...glyph], { origin: p(...origin) });
  const o = { origin: p(12, 12) };
  if (!ctx.solid) {
    return { cloud: part(cutBack(ctx, [cloudShape(ctx, place), cloudHighlight(ctx, place)], glyph, gap), o), badge };
  }
  return { cloud: part([notched(ctx, cloudShape(ctx, place), glyph, origin, gap), cloudHighlight(ctx, place)], o), badge };
}

/**
 * Cloud: three soft lobes (a small one left, a tall one top, a mid one right) joined by fillets into one smooth
 * curve, on a flat floor, centred on the canvas; cloud-download's cloud, closed. A highlight on the tall lobe from
 * 24px. The anchor for every cloud-* icon: the lobes, the open cloud that weather falls from, and the corner
 * badge cut live here. Solid: the filled cloud, highlight cut out. Motion: a pop on state change.
 */
export default defineIcon({
  id: 'cloud',
  tier: 'standard',
  tags: ['weather', 'overcast', 'online', 'storage', 'icloud', 'backup'],
  category: 'weather',
  solid: true,
  parts: (ctx) => ({
    cloud: part([cloudShape(ctx, CENTRED, { fill: true }), cloudHighlight(ctx)], { origin: ctx.p(12, 12) }),
  }),
  motion: { recipes: [pop(['cloud'])] },
});
