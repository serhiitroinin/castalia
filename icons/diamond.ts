import { defineIcon, elementGeometry, geometry, part, polygon, type Ctx, type Element, type Subpath } from '@castalia/dsl';

// ---------------------------------------------------------------------------
// Dashing, shared by the dashed shapes (circle-dashed, square-dashed, square-dashed-top).
// triangle-dashed's rhythm made reusable: one dash centred on each run of the outline, a centreline gap of two
// strokes at every size (an ink gap of one stroke after the round caps), and the length between two dashes
// split by weight. A bent corner dash weighs 3 against a straight side dash's 2 (triangle-dashed's 0.6 / 0.4),
// because a bent dash reads shorter than a straight one.
// ---------------------------------------------------------------------------

/** One dash: its centre (arc length along the outline) and its weight. */
export interface Dash {
  readonly at: number;
  readonly weight: number;
}

/** An element's centreline outline as one closed subpath. */
export const outlineOf = (ctx: Ctx, el: Element): Subpath => elementGeometry(el, ctx.grid)[0]!;

const total = (sp: Subpath): number => sp.segments.reduce((a, s) => a + geometry.segLength(s), 0);

/** A dash centred on every segment: straight runs weigh 2, corners 3 (triangle-dashed's rhythm). */
export function segmentDashes(sp: Subpath): Dash[] {
  const out: Dash[] = [];
  let acc = 0;
  for (const s of sp.segments) {
    const len = geometry.segLength(s);
    out.push({ at: acc + len / 2, weight: s.type === 'line' ? 2 : 3 });
    acc += len;
  }
  return out;
}

/** `n` equal dashes spread evenly from the subpath's start (a circle starts at 12 o'clock). */
export const evenDashes = (sp: Subpath, n: number): Dash[] =>
  Array.from({ length: n }, (_, i) => ({ at: (total(sp) * i) / n, weight: 1 }));

/**
 * Each dash's [start, end] in arc length. Spans may run below 0 or past the length: they wrap on the closed
 * outline. Between two dashes, the run less the gap is shared by their weights.
 */
export function dashSpans(ctx: Ctx, sp: Subpath, dashes: readonly Dash[]): [number, number][] {
  const L = total(sp);
  const gap = 2 * ctx.stroke;
  const n = dashes.length;
  return dashes.map(({ at, weight }, i) => {
    const prev = dashes[(i + n - 1) % n]!;
    const next = dashes[(i + 1) % n]!;
    const prevAt = prev.at - (i === 0 ? L : 0);
    const nextAt = next.at + (i === n - 1 ? L : 0);
    const before = ((at - prevAt - gap) * weight) / (weight + prev.weight);
    const after = ((nextAt - at - gap) * weight) / (weight + next.weight);
    return [at - before, at + after];
  });
}

/** Path data for spans of a closed outline, wrapping any span that crosses the outline's start. */
export function spansToD(sp: Subpath, spans: readonly (readonly [number, number])[]): string {
  const L = total(sp);
  const out: Subpath[] = spans.map(([a, b]) => {
    let d0 = a;
    let d1 = b;
    if (d0 < 0) d0 += L;
    if (d1 > L) d1 -= L;
    if (d0 < d1) return geometry.sliceSubpath(sp, d0, d1);
    const tail = geometry.sliceSubpath(sp, d0, L);
    const head = geometry.sliceSubpath(sp, 0, d1);
    return { closed: false, segments: [...tail.segments, ...head.segments] };
  });
  return geometry.subpathsToD(out);
}

/** An outline cut into dashes (one per segment unless `dashes` is given), as one path's data. */
export function dashed(ctx: Ctx, el: Element, dashes?: (sp: Subpath) => Dash[]): string {
  const sp = outlineOf(ctx, el);
  return spansToD(sp, dashSpans(ctx, sp, (dashes ?? segmentDashes)(sp)));
}

// ---------------------------------------------------------------------------
// The diamond.
// ---------------------------------------------------------------------------

/** Squircle reach at the four tips: the container reach, as on square.ts's box. */
const REACH = 5;
/** Half-width over half-height: an upright lozenge (the playing-card diamond), not a square turned 45°. */
const ASPECT = 0.8;
/**
 * A tip rounded at reach R sits 0.2·R·2cos(θ/2) inside its vertex (the squircle's midpoint with handles at 0.8),
 * θ the tip's angle: 1.56 at the top and bottom tips (θ 77°).
 */
const TIP_INSET = 0.2 * REACH * 2 * Math.cos(Math.atan(ASPECT));
/** Where the top and bottom tips' ink lands (UI units from the edge of the canvas): triangle-alert's blob height. */
const TIP_INK = 1.9;

/**
 * The diamond: an upright rounded rhombus, 0.8 as wide as it is tall, tips on the axes, all four corners at the
 * container reach 5. A flat-sided rhombus reads lighter than the 18 square, so it spans the live area top to
 * bottom: the tips' ink stops 1.9 from the edge, as a pointed form may (about 20 × 16 ink). The vertices move out
 * with the stroke so the ink extent stays put at every size. The upright proportion keeps it clear of a square
 * turned 45° and gives the marks inside a taller middle.
 */
export function diamondShape({ p, s, hw }: Ctx): Element {
  const h = 12 - TIP_INK - hw / s(1) + TIP_INSET;
  const w = h * ASPECT;
  const v = (x: number, y: number) => [...p(12 + x, 12 + y), s(REACH)] as [number, number, number];
  return polygon([v(0, -h), v(w, 0), v(0, h), v(-w, 0)], { fill: true });
}

/**
 * The diamond holding a centred mark, as octagon.ts's `octagonMark`: shared by diamond-alert and diamond-plus.
 * Solid: filled diamond, the mark cut out at stroke width.
 */
export function diamondMark(ctx: Ctx, mark: readonly Element[]) {
  return {
    diamond: part([diamondShape(ctx)]),
    mark: part(mark.map((el) => ({ ...el, options: { ...el.options, knock: true } }))),
  };
}

/** The bare rounded diamond. Solid: filled. */
export default defineIcon({
  id: 'diamond',
  tier: 'lean',
  tags: ['shape', 'rhombus', 'geometry', 'lozenge', 'polygon', 'suit'],
  category: 'shapes',
  solid: true,
  parts: (ctx) => ({ diamond: part([diamondShape(ctx)]) }),
});
