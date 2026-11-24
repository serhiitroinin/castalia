import { signatureOpen } from '@castalia/rulebook';
import { geometry as G, type ResolvedIcon, type Subpath, type Vec } from '@castalia/dsl';
import type { ElementMark, PassContext, SignatureMark, WorkElement } from './types.js';

// ---------------------------------------------------------------------------
// corner-tr, open forms: icons without a container square the stroke terminal or joint
// furthest to the top-right (rulebook/README.md, "Open forms").
// ---------------------------------------------------------------------------

/** A stroke terminal or joint that could carry the open-form signature. */
export interface SignatureCandidate {
  readonly kind: 'terminal' | 'joint';
  readonly part: string;
  /** Index into the work elements. */
  readonly element: number;
  readonly subpath: number;
  /** Arc length along the subpath (0 or total for terminals). */
  readonly d: number;
  readonly at: Vec;
  /** How far toward the top-right, in UI units: (x − y) / grid scale. */
  readonly score: number;
  /** Touches another stroke (or a badge knockout), so a squared end or mitre would not be seen. */
  readonly hidden: boolean;
  /** The element carries `signature: 'here'` or a point. */
  readonly override: boolean;
  /** The point the author named with `signature: [x, y]` (grid units); the nearest candidate wins. */
  readonly near?: Vec;
  /** Construction order (tie-break of last resort). */
  readonly order: number;
}

const DEG = Math.PI / 180;

/** Unit tangent at the very start / end of a subpath. */
const startTangent = (sp: Subpath): Vec => G.segTangent(sp.segments[0]!, 0);
const endTangent = (sp: Subpath): Vec => G.segTangent(sp.segments[sp.segments.length - 1]!, 1);

/** Non-degenerate segments only (fillets can leave zero-length pieces). */
const live = (sp: Subpath): Subpath => ({ closed: sp.closed, segments: sp.segments.filter((s) => G.segLength(s) > G.EPS) });

interface Joint {
  readonly d: number;
  readonly at: Vec;
  /** Unit tangents arriving at and leaving the joint. */
  readonly tin: Vec;
  readonly tout: Vec;
  /** Lengths of the two segments that meet there. */
  readonly lin: number;
  readonly lout: number;
}

/** Points where a subpath turns by at least `jointAngle` (fillets and arc/line tangencies are smooth). */
export function joints(sp0: Subpath): Joint[] {
  const sp = live(sp0);
  const segs = sp.segments;
  const out: Joint[] = [];
  const min = signatureOpen.jointAngle * DEG;
  let acc = 0;
  const lengths = segs.map((s) => G.segLength(s));
  for (let k = 0; k < segs.length; k++) {
    acc += lengths[k]!;
    const last = k === segs.length - 1;
    if (last && !sp.closed) break;
    const a = segs[k]!;
    const b = segs[last ? 0 : k + 1]!;
    const tin = G.segTangent(a, 1);
    const tout = G.segTangent(b, 0);
    const turn = Math.acos(Math.max(-1, Math.min(1, G.dot(tin, tout))));
    if (turn < min) continue;
    out.push({ d: last ? 0 : acc, at: G.segEnd(a), tin, tout, lin: lengths[k]!, lout: lengths[last ? 0 : k + 1]! });
  }
  return out;
}

/** Does a point on element `self` touch another stroke, a filled shape, a dot or a badge knockout? */
function touches(p: Vec, self: number, subpath: number, els: readonly WorkElement[], ctx: PassContext): boolean {
  const hw = els[self]!.strokeWidth / 2;
  const slack = signatureOpen.touch * ctx.grid.scale;
  return els.some((o, i) => {
    if (o.source.kind === 'dot') {
      const r = o.source.r ?? ctx.grid.dot;
      return G.dist(p, o.source.c) < r + hw + slack;
    }
    const reach = hw + o.strokeWidth / 2 + (o.role === 'badge' ? ctx.grid.badge.gap : 0) + slack;
    return o.geometry.some((sp, j) => {
      if (i === self && j === subpath) return false;
      return G.nearestOnSubpath(sp, p).distance < reach;
    });
  });
}

/** Every terminal and joint the open-form rule may pick, in construction order. */
export function signatureCandidates(els: readonly WorkElement[], ctx: PassContext): SignatureCandidate[] {
  const optedOut = new Set(ctx.icon.parts.filter((p) => p.signature === 'none').map((p) => p.name));
  const out: SignatureCandidate[] = [];
  const k = ctx.grid.scale;
  els.forEach((el, i) => {
    if (el.role !== 'base' || el.source.kind === 'dot' || el.source.kind === 'badge') return;
    if (el.strokeWidth !== ctx.grid.stroke) return; // hairlines never carry the signature
    if (el.source.options.signature === 'none' || optedOut.has(el.part)) return;
    const sig = el.source.options.signature;
    const override = sig === 'here' || Array.isArray(sig);
    const near = Array.isArray(sig) ? (sig as Vec) : undefined;
    el.geometry.forEach((sp0, j) => {
      const sp = live(sp0);
      if (!sp.segments.length) return;
      const push = (kind: 'terminal' | 'joint', d: number, at: Vec): void => {
        out.push({
          kind,
          part: el.part,
          element: i,
          subpath: j,
          d,
          at,
          score: (at[0] - at[1]) / k,
          hidden: touches(at, i, j, els, ctx),
          override,
          ...(near ? { near } : {}),
          order: out.length,
        });
      };
      if (!sp.closed) {
        push('terminal', 0, G.subpathStart(sp));
        push('terminal', G.subpathLength(sp), G.subpathEnd(sp));
      }
      for (const jt of joints(sp)) push('joint', jt.d, jt.at);
    });
  });
  return out;
}

const r3 = (n: number): number => Math.round(n * 1000) / 1000;

/**
 * Pick the signature feature.
 * 1. Candidates on `signature: 'here'` elements, if any (hidden ones included: the author decided);
 *    otherwise every visible candidate. An element that names a point gives the candidate nearest it.
 * 2. Highest (x − y) wins. Everything within `margin` of the best ties.
 * 3. A tie goes to the top-most (smallest y), then the right-most, then a terminal over a joint,
 *    then construction order.
 */
export function pickSignature(cands: readonly SignatureCandidate[], margin: number = signatureOpen.margin): SignatureCandidate | null {
  const forced = cands.filter((c) => c.override);
  const pool = forced.length ? forced : cands.filter((c) => !c.hidden);
  if (!pool.length) return null;
  const aimed = pool.filter((c) => c.near);
  if (aimed.length) return aimed.reduce((a, b) => (G.dist(b.at, b.near!) < G.dist(a.at, a.near!) ? b : a));
  const best = Math.max(...pool.map((c) => c.score));
  const group = pool.filter((c) => c.score >= best - margin - 1e-9);
  group.sort(
    (a, b) =>
      r3(a.at[1]) - r3(b.at[1]) ||
      r3(b.at[0]) - r3(a.at[0]) ||
      (a.kind === b.kind ? 0 : a.kind === 'terminal' ? -1 : 1) ||
      a.order - b.order,
  );
  return group[0] ?? null;
}

/** The stub that squares a terminal: the last `L` of the stroke, drawn with a square cap. */
/**
 * Squared terminal: the last L of the stroke is trimmed off the base (`rest`) and redrawn as the
 * stub, running from the junction to hw past the endpoint with butt caps — the square end drawn as
 * geometry. Overlaying a stub on the untrimmed base drew both anti-aliased edges twice along L,
 * which read as a step in the stroke at 16px.
 */
function terminalMark(sp: Subpath, atStart: boolean, hw: number, stroke: number): { mark: ElementMark; rest: Subpath } {
  const total = G.subpathLength(sp);
  const L = Math.min(stroke, total / 2);
  const at = atStart ? G.subpathStart(sp) : G.subpathEnd(sp);
  const t = atStart ? G.mul(startTangent(sp), -1) : endTangent(sp);
  const n: Vec = [-t[1], t[0]];
  const tip = G.add(at, G.mul(t, hw));
  const end = atStart ? G.reverseSubpath(G.sliceSubpath(sp, 0, L)) : G.sliceSubpath(sp, total - L, total);
  const stub: Subpath = { closed: false, segments: [...end.segments, { type: 'line', p0: at, p1: tip }] };
  const rest = atStart ? G.sliceSubpath(sp, L, total) : G.sliceSubpath(sp, 0, total - L);
  return { mark: { kind: 'terminal', at, stub, tips: [G.add(tip, G.mul(n, hw)), G.add(tip, G.mul(n, -hw))] }, rest };
}

/** The stub that mitres a joint: `L` either side of it, drawn with a mitre join and butt caps. */
function jointMark(sp: Subpath, jt: Joint, hw: number, stroke: number): ElementMark {
  const L = Math.min(stroke, jt.lin / 2, jt.lout / 2);
  const total = G.subpathLength(sp);
  const stub: Subpath =
    jt.d < G.EPS
      ? { closed: false, segments: [...G.sliceSubpath(sp, total - L, total).segments, ...G.sliceSubpath(sp, 0, L).segments] }
      : G.sliceSubpath(sp, jt.d - L, jt.d + L);
  // Interior angle between the two strokes; the mitre tip sits hw / sin(θ/2) out along the bisector.
  const u1 = G.mul(jt.tin, -1);
  const u2 = jt.tout;
  const theta = Math.acos(Math.max(-1, Math.min(1, G.dot(u1, u2))));
  const ratio = 1 / Math.sin(theta / 2);
  const tips: Vec[] = [];
  if (ratio <= signatureOpen.miterLimit) tips.push(G.add(jt.at, G.mul(G.norm(G.mul(G.add(u1, u2), -1)), hw * ratio)));
  return { kind: 'joint', at: jt.at, stub, tips };
}

/** Unit vector `v` turned by `deg` degrees (clockwise on screen). */
const turn = (v: Vec, deg: number): Vec => {
  const a = deg * DEG;
  return [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
};

/** Toward the top-right of the grid (screen y runs down). */
const TOP_RIGHT: Vec = [Math.SQRT1_2, -Math.SQRT1_2];

/**
 * Chamfer character: the terminal is cut at 45° instead of squared. SVG has no slanted cap, so the
 * last `L` of the stroke is trimmed off the element and redrawn as its own stroked stub with a
 * square cap, clipped by a half-plane whose edge is the 45° end face. The face is turned 45° from
 * square toward the top-right (it cuts the square end's top-right-most corner off, like the
 * container chamfer) and passes through the point hw past the endpoint, where the square cap's face
 * would be, so the stroke keeps its optical length: one edge reaches 2·hw past the endpoint, the
 * other stops at it.
 *
 * The stub runs from `L` back to hw past the endpoint, so its square cap always reaches the far end
 * of the face, whatever `stroke-width` the consumer sets: at any width the end is a full 45° cut
 * through the same face midpoint (a wider stroke's lean-side edge simply stops a little earlier).
 *
 * The far corner reaches hw further than a square cap would. Where that would leave the live area
 * (`box`, the grid's padding), the whole cut slides back along the stroke until it fits, so the stroke
 * gets at most hw shorter; past that the caller falls back to the square cap.
 *
 * Needs a straight end (at least `L` plus any slide of line); returns null for a curved end, and the
 * caller falls back to the square cap.
 */
export function slantMark(
  sp: Subpath,
  atStart: boolean,
  hw: number,
  stroke: number,
  box: { readonly lo: number; readonly hi: number } = { lo: -Infinity, hi: Infinity },
): { mark: ElementMark; rest: Subpath } | null {
  const total = G.subpathLength(sp);
  const endSeg = atStart ? sp.segments[0]! : sp.segments[sp.segments.length - 1]!;
  if (endSeg.type !== 'line') return null;
  const end = atStart ? G.subpathStart(sp) : G.subpathEnd(sp);
  const t = atStart ? G.mul(startTangent(sp), -1) : endTangent(sp);
  const m: Vec = [-t[1], t[0]];
  // End-face normal: the stroke direction turned ±45°, whichever faces the top-right more.
  const a = turn(t, 45);
  const b = turn(t, -45);
  const face = G.dot(b, TOP_RIGHT) > G.dot(a, TOP_RIGHT) + 1e-9 ? b : a;
  // Face end points (the ink beyond the half-stroke envelope): 0 past the end on the side the face
  // leans toward, 2·hw past it on the other.
  const tips = (at: Vec): Vec[] =>
    ([1, -1] as const).map((s) => {
      const side = G.mul(m, s * hw);
      return G.add(G.add(at, side), G.mul(t, G.dot(side, face) > 0 ? 0 : 2 * hw));
    });
  // Slide back along the stroke until both face ends are inside the live area.
  let slide = 0;
  for (const p of tips(end)) {
    for (const k of [0, 1] as const) {
      if (Math.abs(t[k]) < 1e-9) continue;
      const over = t[k] > 0 ? p[k] - box.hi : box.lo - p[k];
      if (over > 0) slide = Math.max(slide, over / Math.abs(t[k]));
    }
  }
  if (slide > hw + G.EPS) return null;
  const L = Math.min(stroke, (total - slide) / 2);
  if (G.segLength(endSeg) < L + slide - G.EPS) return null;
  const at = G.sub(end, G.mul(t, slide));
  const mid = G.add(at, G.mul(t, hw));
  const back = G.sub(at, G.mul(t, L));
  const stub: Subpath = { closed: false, segments: [{ type: 'line', p0: back, p1: mid }] };
  // Keep dot(p − mid, face) ≤ 0: a square 2·reach wide with one edge on the face line.
  const reach = Math.max(4 * stroke, 1);
  const u: Vec = [-face[1], face[0]];
  const q = [G.add(mid, G.mul(u, reach)), G.sub(mid, G.mul(u, reach))] as const;
  const pts: Vec[] = [q[0], q[1], G.sub(q[1], G.mul(face, 2 * reach)), G.sub(q[0], G.mul(face, 2 * reach))];
  const clip: Subpath = { closed: true, segments: pts.map((p0, i) => ({ type: 'line', p0, p1: pts[(i + 1) % pts.length]! })) };
  const cut = L + slide;
  const rest = atStart ? G.sliceSubpath(sp, cut, total) : G.sliceSubpath(sp, 0, total - cut);
  return { mark: { kind: 'slant', at, stub, clip, tips: tips(at) }, rest };
}

export interface MarkOptions {
  /** Chamfer character: cut a picked terminal at 45° instead of squaring it (joints stay mitred). */
  readonly slant?: boolean;
  /** Drop candidates before picking (e.g. ends a breathing gap created). */
  readonly exclude?: (c: SignatureCandidate) => boolean;
}

/** Build the stub for a picked candidate and attach it to its element. */
export function applyMark(els: WorkElement[], c: SignatureCandidate, ctx: PassContext, opts: MarkOptions = {}): void {
  const el = els[c.element]!;
  const sp = live(el.geometry[c.subpath]!);
  const hw = el.strokeWidth / 2;
  if (c.kind === 'terminal') {
    const slant = opts.slant ? slantMark(sp, c.d < G.EPS, hw, ctx.grid.stroke, { lo: ctx.grid.padding, hi: ctx.grid.viewBox - ctx.grid.padding }) : null;
    if (slant) {
      el.geometry = el.geometry.map((g, i) => (i === c.subpath ? slant.rest : g));
      el.mark = slant.mark;
      return;
    }
    const sq = terminalMark(sp, c.d < G.EPS, hw, ctx.grid.stroke);
    el.geometry = el.geometry.map((g, i) => (i === c.subpath ? sq.rest : g));
    el.mark = sq.mark;
    return;
  }
  const jt = joints(sp).find((j) => Math.abs(j.d - c.d) < 1e-6);
  if (jt) el.mark = jointMark(sp, jt, hw, ctx.grid.stroke);
}

export const hasContainer = (icon: ResolvedIcon): boolean => icon.parts.some((p) => p.elements.some((e) => e.kind === 'shape' && e.container));

/** Open-form signature: pick, attach the stub, report the mark. Icons with a container are left alone. */
export function markOpenForm(els: WorkElement[], ctx: PassContext, opts: MarkOptions = {}): SignatureMark | null {
  if (hasContainer(ctx.icon)) return null;
  const cands = signatureCandidates(els, ctx);
  const pick = pickSignature(opts.exclude ? cands.filter((c) => !opts.exclude!(c)) : cands);
  if (!pick) return null;
  applyMark(els, pick, ctx, opts);
  return { kind: pick.kind, part: pick.part, at: pick.at, source: pick.override ? 'override' : 'auto' };
}
