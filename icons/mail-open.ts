import {
  defineIcon,
  elementGeometry,
  geometry as G,
  line,
  part,
  path,
  polygon,
  polyline,
  roundedRect,
  type Ctx,
  type Element,
  type Subpath,
  type Vec,
} from '@castalia/dsl';
import { pop } from './_motion.ts';
import { clearOf } from './camera.ts';
import { BADGE, BADGE_ARM, badgeGlyph } from './heart-plus.ts';
import { insideOf } from './image.ts';

/**
 * mail.ts's numbers (it exports none; copied as is), UI units, centrelines. Envelope 19 × 14 (x 2.5–21.5,
 * y 5–19, reach `r.outer`). The flap leaves the side walls at `flapY` (just below the corner curves) and
 * sags to a broad squircle vertex (reach 3.5) at (12, `vertexY`).
 */
export const ENVELOPE = { l: 2.5, r: 21.5, t: 5, b: 19, flapY: 10, vertexY: 14.5, vertexReach: 3.5 } as const;

/** The closed envelope's body, as mail.ts draws it; `fill` in solid. */
export function envelopeBody({ p, s, r }: Ctx, options: { fill?: boolean } = {}): Element {
  const { l, r: right, t, b } = ENVELOPE;
  return roundedRect(...p(l, t), s(right - l), s(b - t), r.outer, options);
}

/** The closed envelope's flap, as mail.ts draws it (knocked out of the filled body in solid). */
export function envelopeFlap({ p, s }: Ctx, options: { knock?: boolean } = { knock: true }): Element {
  const { l, r, flapY, vertexY, vertexReach } = ENVELOPE;
  return polyline([p(l, flapY), [...p(12, vertexY), s(vertexReach)], p(r, flapY)], options);
}

/** mail.ts exactly: `envelope` (filled in solid) and `flap` parts. */
export function envelopeParts(ctx: Ctx) {
  return {
    envelope: part([envelopeBody(ctx, { fill: true })]),
    flap: part([envelopeFlap(ctx)]),
  };
}

/**
 * Corner badge centre (UI units): heart-plus's badge (18.5 18.5) moved a further 0.75 into the corner, so a
 * glyph of heart-plus's size keeps the badge gap (a stroke at 16) to the flap's right arm and the flap stays
 * whole. The rulebook's 18 18 sits in the flap's way: the V's right arm would be cut to a stub.
 */
export const MAIL_BADGE_C: Vec = [19.25, 19.25];

/** `ctx` with `p` shifted by (`dx`, `dy`) UI units, to move a glyph drawn at fixed coordinates. */
export function shifted(ctx: Ctx, dx: number, dy: number): Ctx {
  return { ...ctx, p: (x: number, y: number) => ctx.p(x + dx, y + dy) } as Ctx;
}

/**
 * The corner modifiers at `MAIL_BADGE_C`: heart-plus's `badgeGlyph` (circle-plus's mark at arms 2.75, its
 * minus, and check.ts's mark at the same width) moved over from heart-plus's badge; the x is the plus turned
 * 45° at circle-x's 0.75 of the arm.
 */
export function mailBadgeGlyph(ctx: Ctx, kind: 'plus' | 'minus' | 'check' | 'x'): Element[] {
  // The check runs half a unit wider than the plus to its right, so it moves only 0.25 over to stay in the live area.
  const dx = kind === 'check' ? 0.25 : MAIL_BADGE_C[0] - BADGE[0];
  if (kind !== 'x') return badgeGlyph(shifted(ctx, dx, MAIL_BADGE_C[1] - BADGE[1]), kind);
  const { p } = ctx;
  const [x, y] = MAIL_BADGE_C;
  const d = 0.75 * BADGE_ARM;
  return [line(p(x - d, y - d), p(x + d, y + d)), line(p(x + d, y - d), p(x - d, y + d))];
}

/** Glyph centreline samples (grid units) with their ink radius. */
function glyphSamples({ grid, stroke }: Ctx, els: readonly Element[]): { q: Vec; r: number }[] {
  const out: { q: Vec; r: number }[] = [];
  for (const el of els) {
    if (el.kind === 'dot') {
      out.push({ q: el.c, r: el.r ?? grid.dot });
      continue;
    }
    for (const sp of elementGeometry(el, grid)) {
      const L = G.subpathLength(sp);
      const n = Math.max(2, Math.ceil(L / (0.1 * grid.scale)));
      for (let i = 0; i <= n; i++) out.push({ q: G.subpathPointAt(sp, (i / n) * L), r: stroke / 2 });
    }
  }
  return out;
}

/**
 * camera's `clearOf`, then any piece left shorter than `STUB` dropped: the flap's right arm, cut by the
 * badge near the wall, would otherwise leave a stub hanging off the right wall (at 16 and 20).
 */
const STUB = 4;
export function cutBack(ctx: Ctx, base: readonly Element[], guard: readonly Element[], gap: number): Element[] {
  return clearOf(ctx, base, guard, gap).flatMap((el): Element[] => {
    if (el.kind !== 'path') return [el];
    const sps = elementGeometry(el, ctx.grid);
    const kept = sps.filter((sp) => sp.closed || G.subpathLength(sp) >= ctx.s(STUB));
    if (kept.length === sps.length) return [el];
    return kept.length ? [path(G.subpathsToD(kept), el.options)] : [];
  });
}

/**
 * The closed envelope with a corner modifier (`glyph`, drawn bottom right), as folder-check's
 * `badgedFolder`: body and flap cut back wherever they come within the badge gap (a stroke at 16, where
 * that is wider) of the glyph's ink, via camera's `clearOf`. Solid: the filled body is notched along the
 * same clearance line (traced round the glyph from `origin`), the flap knocked out and cut back the same
 * way, and the glyph stays drawn as lines in the notch. The anchor for every badged mail-* icon.
 */
export function badgedMail(ctx: Ctx, glyph: readonly Element[], origin: Vec = MAIL_BADGE_C) {
  const { grid, stroke, p } = ctx;
  const gap = Math.max(grid.badge.gap, stroke);
  const badge = part([...glyph], { origin: p(...origin) });
  if (!ctx.solid) {
    return {
      envelope: part(cutBack(ctx, [envelopeBody(ctx), envelopeFlap(ctx, {})], glyph, gap), { origin: p(12, 12) }),
      badge,
    };
  }
  const R = gap + stroke;
  const samples = glyphSamples(ctx, glyph).map(({ q, r }) => ({ q, R: R + r - stroke / 2 }));
  const near = (q: Vec): boolean => samples.some((m) => G.dist(q, m.q) < m.R);
  const [sp] = elementGeometry(envelopeBody(ctx, { fill: true }), grid);
  const pieces = G.removeIntervals(sp!, G.insideIntervals(sp!, near));
  // A cut across the path's start leaves two pieces: rejoin them round the start.
  const open: Subpath =
    pieces.length === 2 ? { closed: false, segments: [...pieces[1]!.segments, ...pieces[0]!.segments] } : pieces[0]!;
  const c = p(...origin);
  // The clearance line is star-shaped about the badge centre: its radius along each ray.
  const rho = (t: number): Vec => {
    const u: Vec = [Math.cos(t), Math.sin(t)];
    let lo = 0;
    let hi = 4 * R + ctx.s(6);
    for (let k = 0; k < 40; k++) {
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
  // From the end back to the start round the side that lies inside the envelope.
  const inside = insideOf(sp!);
  const span = inside(rho(t0 + ccw / 2)) ? ccw : ccw - 2 * Math.PI;
  // 1° steps keep each chord under the min-gap lint's floor, so the curve is not read as strokes.
  const n = Math.max(4, Math.ceil(Math.abs(span) / (Math.PI / 180)));
  let d = G.subpathToD(open);
  for (let i = 1; i < n; i++) {
    const q = rho(t0 + (span * i) / n);
    d += `L${G.fmt(q[0])} ${G.fmt(q[1])}`;
  }
  return {
    envelope: part([path(`${d}Z`, { fill: true }), ...cutBack(ctx, [envelopeFlap(ctx)], glyph, gap)], {
      origin: p(12, 12),
    }),
    badge,
  };
}

/**
 * The open envelope, UI units: mail's 19-wide body, its floor dropped to 20.5, the side walls rising to
 * shoulders at `shoulderY` and the flap folded up into a roof whose peak (reach 3.5, as mail's flap vertex)
 * sits at `peakY`. The pocket's front edge is mail's flap, hung from the shoulders. The shoulders are
 * sharp (round joins), so roof, wall and pocket edge meet at one point instead of the V's ends poking out
 * of a rounded corner.
 */
export const OPEN = { shoulderY: 10.5, peakY: 3, b: 20.5 } as const;

/** The open envelope's silhouette: one closed squircle polygon; `fill` in solid. */
export function openBody({ p, s, r }: Ctx, options: { fill?: boolean } = {}): Element {
  const { l, r: right, vertexReach } = ENVELOPE;
  const { shoulderY, peakY, b } = OPEN;
  return polygon(
    [
      [...p(12, peakY), s(vertexReach)],
      p(right, shoulderY),
      [...p(right, b), r.outer],
      [...p(l, b), r.outer],
      p(l, shoulderY),
    ],
    options,
  );
}

/** The pocket's front edge: mail's flap V (same depth and vertex reach) from shoulder to shoulder. */
export function openPocket({ p, s }: Ctx): Element {
  const { l, r, flapY, vertexY, vertexReach } = ENVELOPE;
  const y = OPEN.shoulderY;
  return polyline([p(l, y), [...p(12, y + vertexY - flapY), s(vertexReach)], p(r, y)], { knock: true });
}

/**
 * Mail-open: the opened envelope, flap up. mail's body and flap re-hung: the flap folds up into a soft roof
 * over the walls, and mail's V becomes the pocket's front edge. Helpers for the closed envelope and the
 * corner badge cut (used by every mail-* icon) live here too. Solid: filled silhouette, pocket edge cut out.
 */
export default defineIcon({
  id: 'mail-open',
  tier: 'standard',
  tags: ['email', 'envelope', 'read', 'opened', 'letter', 'message'],
  category: 'communication',
  solid: true,
  parts: (ctx) => ({
    envelope: part([openBody(ctx, { fill: true })]),
    flap: part([openPocket(ctx)]),
  }),
  motion: { recipes: [pop(['envelope', 'flap'], 'state', 'arrive')] },
});
