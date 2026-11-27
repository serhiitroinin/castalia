import {
  circle,
  dot,
  geometry as G,
  line,
  parsePath,
  part,
  path,
  polyline,
  type Ctx,
  type Element,
  type Vec,
} from '@castalia/dsl';
import { scaledCheck } from './check.ts';

/**
 * The corner modifier badge, one drawing for every badged base (mail-plus, user-x, cloud-check, book-search,
 * clipboard-clock …). The rulebook badge: centre (18, 18), radius 3, so every glyph's centreline sits in the
 * 15–21 box and its ink stays inside the 2–22 live area at every size. Each base cuts itself back around the
 * glyph with `badgeGap`; the glyph itself never moves per call, so plus, x, check and the rest line up across
 * families.
 */

/** Rulebook badge centre (UI units). */
export const BADGE_C: Vec = [18, 18];
/** Rulebook badge radius (UI units): the glyph box is 15–21. */
export const BADGE_R = 3;

/** True at 16px (stroke 2.25 in 24-unit space). */
const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/**
 * The cut-back gap between a badge glyph's ink and the base: the rulebook badge gap, or a stroke at 16 where
 * that is wider. Every badged base uses this one value.
 */
export const badgeGap = ({ grid, stroke }: Ctx): number => Math.max(grid.badge.gap, stroke);

export type BadgeKind = 'plus' | 'minus' | 'x' | 'check' | 'alert' | 'search' | 'heart' | 'edit' | 'clock';

/**
 * Where a kind's glyph is centred (UI units). All sit on the rulebook centre except two. The alert: a one-stroke
 * exclamation is narrow, so it stands at the box's right side (x 20, the mail-alert convention) and the base
 * keeps the 2 units it would otherwise lose to empty badge. The edit: the pencil is larger than the box, so its
 * centre moves up-left until its lower-right edges sit on the box's (21, 21).
 */
export function badgeCentre(kind: BadgeKind): Vec {
  if (kind === 'alert') return [20, BADGE_C[1]];
  if (kind === 'edit') return [BADGE_C[0] + BADGE_R - PENCIL_FIT.size / 2, BADGE_C[1] + BADGE_R - PENCIL_FIT.size / 2];
  return BADGE_C;
}

/** heart-plus's HEART outline at 20 and up, UI units (heart.ts's drawing). Box 3–21 × 4.25–20.35. */
const HEART =
  'M12 6.8C11 5.1 9.5 4.25 7.9 4.25C5.2 4.25 3 6.5 3 9.25c0 5 6 9.2 9 11.1c3-1.9 9-6.1 9-11.1c0-2.75-2.2-5-4.9-5c-1.6 0-3.1.85-4.1 2.55Z';
const HEART_BOX = { c: [12, 12.3] as Vec, w: 18 };

/**
 * pencil.ts's stub as clipboard-edit drew it, in its upright frame pointing left about (12, 12): shoulders 7.4,
 * round end from 12.5, point 2.2 (soft tip r 0.8), half width 3.16, ferrule band at 7.4.
 */
const PENCIL = { shoulder: 7.4, cap: 12.5, half: 3.16, band: 7.4 };
/** Pencil-local to badge-local (about 0 0): turned -45°, point to the lower left. */
const turn = (u: number, v: number): Vec => {
  const r = Math.SQRT1_2;
  const [x, y] = [u - 12, v - 12];
  return [x * r + y * r, -x * r + y * r];
};
/**
 * The pencil at image-edit's 0.76 of pencil.ts: its two sides need a counter of a stroke at 16 and 20, which a
 * 6-unit stub cannot keep, so the edit badge is the one glyph larger than the box. Its sampled bounding box is
 * squared onto the box's lower-right edges (centrelines out to 21, as every other glyph), so it grows up and left
 * into the base instead of out of the live area.
 */
const PENCIL_K = 0.76;
const PENCIL_FIT = (() => {
  const { shoulder, cap, half } = PENCIL;
  const pts: Vec[] = [turn(2.2, 12), turn(shoulder, 12 - half), turn(shoulder, 12 + half)];
  for (let i = 0; i <= 32; i++) {
    const a = -Math.PI / 2 + (i / 32) * Math.PI;
    pts.push(turn(cap + half * Math.cos(a), 12 + half * Math.sin(a)));
  }
  const xs = pts.map((q) => q[0]);
  const ys = pts.map((q) => q[1]);
  const [x1, y1] = [Math.max(...xs), Math.max(...ys)];
  // Pencil-turned offset that lands on the badge's lower-right corner (21, 21).
  return { lr: [x1, y1] as Vec, size: PENCIL_K * Math.max(x1 - Math.min(...xs), y1 - Math.min(...ys)) };
})();

/**
 * One corner modifier glyph, centred on `badgeCentre(kind)` and fitted to the rulebook box (centrelines 15–21;
 * the pencil alone runs larger, up and left):
 * - plus / minus: arms 3 (circle-plus's mark at badge size).
 * - x: the plus turned 45° at 0.75 of the arm, as circle-x (15.75–20.25).
 * - check: check.ts's mark scaled to the box's 6 width, its soft heel kept.
 * - alert: circle-alert's exclamation standing 15–21: stem 3, dot on 21 (16: stem 2.5, dot on 20.75).
 * - search: search's lens, ring r 2.5 (15–20) and a 45° handle out to 21.
 * - heart: heart.ts's outline 6 wide.
 * - edit: pencil.ts's stub at image-edit's 0.76 (clipboard-edit's), point to the lower left, its lower-right
 *   edges on the box's; band from 20px.
 * - clock: a ring of the badge radius with rotate-ccw-clock's bent hands at 12 and 3 (at 16 only the 12).
 */
export function cornerGlyph(ctx: Ctx, kind: BadgeKind): Element[] {
  const { p, s } = ctx;
  const [cx, cy] = badgeCentre(kind);
  const h = BADGE_R;
  const P = (x: number, y: number) => p(cx + x, cy + y);
  switch (kind) {
    case 'plus':
      return [line(P(-h, 0), P(h, 0)), line(P(0, -h), P(0, h))];
    case 'minus':
      return [line(P(-h, 0), P(h, 0))];
    case 'x': {
      const d = 0.75 * h;
      return [line(P(-d, -d), P(d, d)), line(P(d, -d), P(-d, d))];
    }
    case 'check': {
      const k = (2 * h) / 15;
      const pts = scaledCheck(k);
      const xs = pts.map((q) => q[0]);
      const ys = pts.map((q) => q[1]);
      const [mx, my] = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
      const [a, b, c] = pts.map(([u, v]) => P(u - mx, v - my));
      return [polyline([a!, [...b!, s(1.2)], c!])];
    }
    case 'alert': {
      // At 16 the dot rises a quarter (its bigger round stays in the live area) and the stem shortens to keep air.
      const [stem, foot] = is16(ctx) ? [2.5, h - 0.25] : [3, h];
      return [line(P(0, -h), P(0, -h + stem)), dot(P(0, foot))];
    }
    case 'search': {
      const r = 2.5;
      const c = -h + r;
      const rim = c + r * Math.SQRT1_2;
      return [circle(P(c, c), s(r)), line(P(rim + 0.2, rim + 0.2), P(h, h))];
    }
    case 'heart': {
      const f = (2 * h) / HEART_BOX.w;
      const sps = parsePath(HEART).map((sp) =>
        G.mapSubpath(sp, ([x, y]) => P((x - HEART_BOX.c[0]) * f, (y - HEART_BOX.c[1]) * f)),
      );
      return [path(G.subpathsToD(sps))];
    }
    case 'edit': {
      const { lr } = PENCIL_FIT;
      const k = PENCIL_K;
      const f = G.fmt;
      const Q = (u: number, v: number): string => {
        const [x, y] = turn(u, v);
        return p(BADGE_C[0] + h + k * (x - lr[0]), BADGE_C[1] + h + k * (y - lr[1]))
          .map(f)
          .join(' ');
      };
      const { shoulder, cap, half, band } = PENCIL;
      const R = f(s(k * half));
      const r = f(s(k * 0.8));
      const body =
        `M${Q(shoulder, 12 - half)}L${Q(cap, 12 - half)}A${R} ${R} 0 0 1 ${Q(cap, 12 + half)}` +
        `L${Q(shoulder, 12 + half)}L${Q(2.69, 12.69)}A${r} ${r} 0 0 1 ${Q(2.69, 11.31)}Z`;
      return [path(body), path(`M${Q(band, 12 - half)}L${Q(band, 12 + half)}`, { min: 20 })];
    }
    case 'clock': {
      // At 16 the 2.25 stroke leaves a counter under 2 across: one hand up keeps it open; two close it to a blot.
      if (is16(ctx)) return [circle(P(0, 0), s(h)), line(P(0, -1.25), P(0, 0))];
      // At 20 the hands shorten a quarter so the counter keeps a gap round them.
      const [up, out] = ctx.stroke / s(1) > 1.6 ? [1.25, 1] : [1.5, 1.25];
      return [circle(P(0, 0), s(h)), polyline([P(0, -up), [...P(0, 0), s(1.2)], P(out, 0)])];
    }
  }
}

/** A kind's glyph and the centre to hand a `badgedX` helper as its origin (motion pivot, solid notch centre). */
export function cornerBadge(ctx: Ctx, kind: BadgeKind): { glyph: Element[]; origin: Vec } {
  return { glyph: cornerGlyph(ctx, kind), origin: badgeCentre(kind) };
}

/** The `badge` part for a kind's glyph, pivoting on its centre (for bases whose helper sets another origin). */
export function badgePart(ctx: Ctx, kind: BadgeKind, glyph: readonly Element[] = cornerGlyph(ctx, kind)) {
  return part([...glyph], { origin: ctx.p(...badgeCentre(kind)) });
}
