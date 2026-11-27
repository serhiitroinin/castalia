import {
  arc,
  defineIcon,
  dot,
  elementGeometry,
  geometry as G,
  part,
  path,
  type Ctx,
  type Element,
  type Vec,
} from '@castalia/dsl';
import { pop } from './_motion.ts';
import { clearOf } from './camera.ts';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24 (1.25 at Display). */
export const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);
/** True at 16px. */
export const is16 = (ctx: Ctx): boolean => strokeK(ctx) > 2;

/**
 * The wifi mark, UI units, centrelines: a source dot at `c` and three arcs round it opening upward, each
 * spanning `span` either side of north, so the arcs fan out as one wedge.
 * 20 and up: arcs 3.75, 7.5 and 11.25 out (counters of 2.25 at 24, 1.95 at 20), ±50°, the outer tips
 * at x 3.4 / 20.6, so the fan is half again as wide as it is tall.
 * 16: the counters need a full 2.25, so the arcs go 4.75, 9.25, 13.75 out, and at that radius the fan
 * closes to ±45° to stay inside. Either way the mark sits a touch low of centre, as the arcs carry its weight.
 */
export function wifiGeom(ctx: Ctx): { c: Vec; radii: readonly [number, number, number]; span: number } {
  return is16(ctx)
    ? { c: [12, 19.25], radii: [4.75, 9.25, 13.75], span: 45 }
    : { c: [12, 18], radii: [3.75, 7.5, 11.25], span: 50 };
}

/** Where and how large to draw the mark: dot centre `c` (UI units), scale `f` of the radii, `waves` arcs (1–3). */
export interface WifiPlace {
  readonly c: Vec;
  readonly f: number;
  readonly waves: 1 | 2 | 3;
}

/** The mark in its own place: full size, three waves. */
export const wifiHome = (ctx: Ctx): WifiPlace => ({ c: wifiGeom(ctx).c, f: 1, waves: 3 });

/** The source dot. */
export function wifiDot(ctx: Ctx, at: WifiPlace = wifiHome(ctx)): Element {
  return dot(ctx.p(...at.c));
}

/** Wave `i` (0 inner … 2 outer). */
export function wifiWave(ctx: Ctx, i: 0 | 1 | 2, at: WifiPlace = wifiHome(ctx)): Element {
  const { radii, span } = wifiGeom(ctx);
  return arc(ctx.p(...at.c), ctx.s(radii[i] * at.f), 270 - span, 270 + span);
}

/** The outline mark: dot and the first `at.waves` arcs. */
export function wifiLines(ctx: Ctx, at: WifiPlace = wifiHome(ctx)): Element[] {
  const out = [wifiDot(ctx, at)];
  for (let i = 0; i < at.waves; i++) out.push(wifiWave(ctx, i as 0 | 1 | 2, at));
  return out;
}

/**
 * The solid mark: the wedge under the outer arc filled (its stroke rounds the tip at the dot and the arc's
 * ends, so the silhouette is the outline's), with three arcs knocked out halfway between dot and first arc
 * and between the arcs. The bands that stay are the dot and the three waves, each grown to fill its share.
 */
export function wifiWedge(ctx: Ctx, at: WifiPlace = wifiHome(ctx)): Element[] {
  const { p, s } = ctx;
  const { span } = wifiGeom(ctx);
  const radii = wifiGeom(ctx).radii.slice(0, at.waves).map((r) => r * at.f);
  const C = p(...at.c);
  const R = s(radii[radii.length - 1]!);
  const ray = (deg: number): Vec => [C[0] + R * Math.cos((deg * Math.PI) / 180), C[1] + R * Math.sin((deg * Math.PI) / 180)];
  const a = ray(270 - span);
  const b = ray(270 + span);
  const f = (n: number) => G.fmt(n);
  const wedge = path(`M${f(C[0])} ${f(C[1])}L${f(a[0])} ${f(a[1])}A${f(R)} ${f(R)} 0 0 1 ${f(b[0])} ${f(b[1])}Z`, { fill: true });
  const cuts = radii.map((r, i) => (i === 0 ? r / 2 : (r + radii[i - 1]!) / 2));
  // The cuts run past the wedge's sides so they part the bands cleanly: each ends straight above or below
  // the wedge's outer corners (a half turn at most), so the pixel snap sees one anchor there, not two a
  // hair apart that it would push a step apart (and drag a badge beside the mark with them).
  const reach = R * Math.sin((span * Math.PI) / 180);
  const over = (r: number) => (r * s(1) <= reach ? 90 : (Math.asin(reach / (r * s(1))) * 180) / Math.PI);
  return [wedge, ...cuts.map((r) => arc(C, s(r), 270 - over(r), 270 + over(r), { knock: true }))];
}

/** The mark for the active variant: lines in outline, the knocked wedge in solid. */
export function wifiMark(ctx: Ctx, at: WifiPlace = wifiHome(ctx)): Element[] {
  return ctx.solid ? wifiWedge(ctx, at) : wifiLines(ctx, at);
}

/** Centreline samples (grid units) with their ink radius. */
function inkSamples({ grid, stroke }: Ctx, els: readonly Element[], step: number): { q: Vec; r: number }[] {
  const out: { q: Vec; r: number }[] = [];
  for (const el of els) {
    if (el.kind === 'dot') {
      out.push({ q: el.c, r: el.r ?? grid.dot });
      continue;
    }
    for (const sp of elementGeometry(el, grid)) {
      const L = G.subpathLength(sp);
      const n = Math.max(2, Math.ceil(L / step));
      for (let i = 0; i <= n; i++) out.push({ q: G.subpathPointAt(sp, (i / n) * L), r: stroke / 2 });
    }
  }
  return out;
}

/** True when every sample of `els` keeps at least `gap` of ink clear of `guard`. */
function clear(els: { q: Vec; r: number }[], guard: { q: Vec; r: number }[], gap: number): boolean {
  for (const a of els) for (const b of guard) if (G.dist(a.q, b.q) < a.r + b.r + gap) return false;
  return true;
}

/**
 * Where the mark goes beside a corner badge. The badge stays put; the mark keeps its proportions and is
 * drawn as large as it can be (scale `f`, never so small that the counters between arcs drop under a
 * stroke) and as near its own place as it can be, keeping a badge gap (a stroke at 16) clear of the
 * glyph and its centrelines inside the live area. With `trimOuter`, the outer arc may instead be cut back
 * round the glyph as long as most of it (60%) stays. Where three arcs can't fit at a legible spacing (16),
 * two do.
 */
export function placeWifi(ctx: Ctx, glyph: readonly Element[], { trimOuter = false } = {}): WifiPlace {
  const { s } = ctx;
  const k = strokeK(ctx);
  const gap = Math.max(ctx.grid.badge.gap, ctx.stroke);
  const guard = inkSamples(ctx, glyph, s(0.2));
  const lo = s(2.25);
  const hi = s(21.75);
  for (const waves of [3, 2] as const) {
    // The counters (dot to first arc, arc to arc) never drop under a stroke.
    const { radii } = wifiGeom(ctx);
    const fMin = Math.min(1, (2 * k) / Math.min(radii[0], radii[1] - radii[0]));
    for (let f = 1; f >= fMin - 1e-9; f -= 0.025) {
      const rOut = (radii[waves - 1] ?? 0) * f;
      // The ideal: centred like the full mark (crest to dot ink about y 12).
      const ideal: Vec = [12, 12 + (rOut + k / 2) / 2];
      const cands: Vec[] = [];
      for (let x = 6; x <= 14 + 1e-9; x += 0.25) for (let y = 8; y <= 20 + 1e-9; y += 0.25) cands.push([x, y]);
      cands.sort((u, v) => G.dist(u, ideal) - G.dist(v, ideal));
      for (const c of cands) {
        const at: WifiPlace = { c, f, waves };
        const els = wifiLines(ctx, at);
        const pts = inkSamples(ctx, els, s(0.25));
        if (pts.some(({ q }) => q[0] < lo || q[0] > hi || q[1] < lo || q[1] > hi)) continue;
        const inner = trimOuter ? inkSamples(ctx, els.slice(0, -1), s(0.25)) : pts;
        if (!clear(inner, guard, gap)) continue;
        if (trimOuter) {
          const outer = els[els.length - 1]!;
          const kept = clearOf(ctx, [outer], glyph, gap);
          const len = (e: readonly Element[]) =>
            e.flatMap((el) => elementGeometry(el, ctx.grid)).reduce((t, sp) => t + G.subpathLength(sp), 0);
          if (len(kept) < 0.6 * len([outer])) continue;
          // Only one piece may stay, so the arc reads as cut by the badge, not broken.
          if (kept.flatMap((el) => elementGeometry(el, ctx.grid)).length > 1) continue;
        }
        return at;
      }
    }
  }
  return { c: wifiGeom(ctx).c, f: 1, waves: 1 };
}

/**
 * The wifi mark with a corner modifier (`glyph`, bottom right): the mark placed by `placeWifi`, its outer arc
 * cut back round the glyph (badge gap, a stroke at 16) where `trimOuter` lets it. Solid: the knocked wedge,
 * placed clear of the glyph, with the glyph drawn as lines beside it.
 */
export function badgedWifi(ctx: Ctx, glyph: readonly Element[], origin: Vec, { trimOuter = false } = {}) {
  const at = placeWifi(ctx, glyph, { trimOuter: trimOuter && !ctx.solid });
  const gap = Math.max(ctx.grid.badge.gap, ctx.stroke);
  // The dot is clear by placement; only the waves go through the cut (clearOf rounds a dot's reach up a
  // half stroke, which would drop it beside a big glyph such as the gear).
  const [dotEl, ...waves] = wifiLines(ctx, at);
  const mark = ctx.solid ? wifiWedge(ctx, at) : [dotEl!, ...clearOf(ctx, waves, glyph, gap)];
  return {
    wifi: part(mark, { origin: ctx.p(...at.c) }),
    badge: part([...glyph], { origin: ctx.p(...origin) }),
  };
}

/** The four parts of the plain mark: dot and three waves, each its own part so they can pop in turn. */
export function wifiParts(ctx: Ctx) {
  const o = ctx.p(...wifiGeom(ctx).c);
  if (ctx.solid) return { wifi: part(wifiWedge(ctx), { origin: o }) };
  return {
    dot: part([wifiDot(ctx)], { origin: o }),
    'wave-inner': part([wifiWave(ctx, 0)], { origin: o }),
    'wave-middle': part([wifiWave(ctx, 1)], { origin: o }),
    'wave-outer': part([wifiWave(ctx, 2)], { origin: o }),
  };
}

/**
 * Wifi: a source dot under three concentric arcs fanning up as one quarter-turn wedge, the outer arc as
 * wide as the live area. The anchor for every wifi-* icon (mark, placement beside a badge, solid wedge).
 * Solid: the wedge filled, with the gaps between the waves cut out. Motion: the waves pop out in turn.
 */
export default defineIcon({
  id: 'wifi',
  tier: 'standard',
  tags: ['wireless', 'network', 'internet', 'signal', 'connection', 'hotspot'],
  category: 'devices',
  solid: true,
  parts: (ctx) => wifiParts(ctx),
  motion: { recipes: [pop(['wave-inner', 'wave-middle', 'wave-outer'], 'state', 'connect', 60)] },
});
