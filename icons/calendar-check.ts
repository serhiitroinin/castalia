import {
  defineIcon,
  elementGeometry,
  geometry as G,
  line,
  part,
  path,
  roundedRect,
  transformPath,
  type Ctx,
  type Element,
  type Vec,
} from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { markArm } from './circle-plus.ts';
import { sheetCheckAt } from './file-check.ts';

/**
 * calendar.ts's numbers (it exports none; copied as is), UI units, centrelines. Page 18 × 16.5 (x 3–21,
 * y 4.5–21, reach `r.outer`), header line at y 10 (from 20px), binder rings at x 8 and 16 (y 2.75–6).
 * calendar's date dots are left off every calendar-* icon: the mark or badge takes their place.
 */
export const CAL = { l: 3, r: 21, t: 4.5, b: 21, header: 10, rings: [8, 16], ringTop: 2.75, ringBottom: 6 } as const;
/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
export const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);
/** True at 16px. */
export const is16 = (ctx: Ctx): boolean => strokeK(ctx) > 2;
/** Marks are knocked out of the filled page in solid. */
export const knockIf = (ctx: Ctx): { knock?: true } => (ctx.solid ? { knock: true } : {});

/** The page (filled in solid). */
export function calPage({ p, s, r }: Ctx, options: { fill?: boolean } = { fill: true }): Element {
  return roundedRect(...p(CAL.l, CAL.t), s(CAL.r - CAL.l), s(CAL.b - CAL.t), r.outer, options);
}
/** The header line from `min` px (calendar.ts: 20), knocked out in solid. */
export const calHeader = ({ p }: Ctx, min: 16 | 20 | 24 = 20): Element =>
  line(p(CAL.l, CAL.header), p(CAL.r, CAL.header), { knock: true, min });
/** The two binder rings as one path (one element, so badges and marks fit the detail budget); lines in solid. */
export const calRings = ({ s }: Ctx): Element =>
  path(transformPath(CAL.rings.map((x) => `M${x} ${CAL.ringTop}V${CAL.ringBottom}`).join(''), { scale: s(1) }));

// ---------------------------------------------------------------------------
// Marks in the date area (check, plus, minus, x, heart, star, range).
// ---------------------------------------------------------------------------

/**
 * Marked calendars keep the header only at 24: at 20 and 16 a header leaves under 4 units of room, too little
 * for a mark to read, so there the mark takes the whole page (as calendar drops its dates below 24).
 */
export const markHeader = (ctx: Ctx): boolean => strokeK(ctx) < 1.6;

/** Centre of a mark: the date area (header to floor) at 24, the page (top to floor) below. */
export const calMarkC = (ctx: Ctx, header = markHeader(ctx)): Vec => [12, header ? (CAL.header + CAL.b) / 2 : (CAL.t + CAL.b) / 2];

/** Samples along element centrelines (grid units) with their ink radius. */
function inkSamples({ grid, stroke }: Ctx, els: readonly Element[], step = 0.2): { q: Vec; r: number }[] {
  const out: { q: Vec; r: number }[] = [];
  for (const el of els) {
    if (el.kind === 'dot') {
      out.push({ q: el.c, r: el.r ?? grid.dot });
      continue;
    }
    for (const sp of elementGeometry(el, grid)) {
      const L = G.subpathLength(sp);
      const n = Math.max(2, Math.ceil(L / (step * grid.scale)));
      for (let i = 0; i <= n; i++) out.push({ q: G.subpathPointAt(sp, (i / n) * L), r: stroke / 2 });
    }
  }
  return out;
}

/** The frame a mark must clear: page outline, and the header where it ships. */
function frame(ctx: Ctx, header: boolean): Element[] {
  const els = [calPage(ctx, {})];
  if (header) els.push(line(ctx.p(CAL.l, CAL.header), ctx.p(CAL.r, CAL.header)));
  return els;
}

/** Smallest ink gap (UI units) between `mark` and the calendar's frame. */
export function calGap(ctx: Ctx, mark: readonly Element[], header = markHeader(ctx)): number {
  const f = inkSamples(ctx, frame(ctx, header), 0.125);
  let gap = Infinity;
  for (const { q, r } of inkSamples(ctx, mark)) for (const t of f) gap = Math.min(gap, G.dist(q, t.q) - r - t.r);
  return gap / ctx.s(1);
}

/**
 * The largest scale in [lo, hi] at which `make(f)` keeps a stroke (+ 0.25 for snapping) clear of the frame
 * (`header`: whether the header line is part of it).
 */
export function fitOnCalendar(ctx: Ctx, make: (f: number) => readonly Element[], hi = 1, lo = 0.2, header = markHeader(ctx)): number {
  const need = strokeK(ctx) + 0.25;
  if (calGap(ctx, make(hi), header) >= need) return hi;
  let a = lo;
  let b = hi;
  for (let i = 0; i < 10; i++) {
    const m = (a + b) / 2;
    if (calGap(ctx, make(m), header) >= need) a = m;
    else b = m;
  }
  return Math.round(a * 1000) / 1000;
}

/** `els` knocked out of the filled page in solid. */
export const knocked = (ctx: Ctx, els: readonly Element[]): Element[] =>
  ctx.solid ? els.map((el) => ({ ...el, options: { ...el.options, knock: true } }) as Element) : [...els];

/**
 * The calendar (no dates; header from 24, or none for marks that need the whole page) holding `mark` in its
 * date area.
 */
export function markedCalendar(ctx: Ctx, mark: readonly Element[], origin: Vec = calMarkC(ctx), header = true) {
  return {
    page: part(header ? [calPage(ctx), calHeader(ctx, 24)] : [calPage(ctx)], { origin: ctx.p(12, 12) }),
    rings: part([calRings(ctx)]),
    mark: part(knocked(ctx, mark), { origin: ctx.p(...origin) }),
  };
}

/** circle-plus's mark in the date area, arms up to 4, fitted to the room; `minus` keeps the bar. */
export function calPlus(ctx: Ctx, minus = false): Element[] {
  const { p } = ctx;
  const [x, y] = calMarkC(ctx);
  const make = (f: number): Element[] => {
    const a = markArm * f;
    const h = line(p(x - a, y), p(x + a, y));
    return minus ? [h] : [h, line(p(x, y - a), p(x, y + a))];
  };
  return make(fitOnCalendar(ctx, make));
}

// ---------------------------------------------------------------------------
// Corner badges (clock, lock, search, gear, sync, user, arrows).
// ---------------------------------------------------------------------------

/**
 * Drop the scraps a cut leaves (pieces of stroke shorter than `min` UI units, such as the stub of the header
 * between the page's right side and a badge), which read as stray marks rather than as the calendar.
 */
export function dropScraps(ctx: Ctx, els: readonly Element[], min = 2.5): Element[] {
  return els.flatMap((el): Element[] => {
    if (el.kind !== 'path') return [el];
    const sps = elementGeometry(el, ctx.grid);
    const kept = sps.filter((sp) => sp.closed || G.subpathLength(sp) >= ctx.s(min));
    if (kept.length === sps.length) return [el];
    return kept.length ? [path(G.subpathsToD(kept), el.options)] : [];
  });
}

/** Corner badge centre (UI units): the rulebook badge, over the page's lower-right corner. */
export const CAL_BADGE_C: Vec = [18, 18];

/**
 * The calendar (header from 20, no dates) with a corner modifier, bottom right: page and header cut back wherever they come within the badge gap (a stroke at 16) of the glyph's ink (camera's
 * `clearOf`, as file-check's `badgedFile`). Outline only.
 */
export function badgedCalendar(ctx: Ctx, glyph: readonly Element[], origin: Vec = CAL_BADGE_C) {
  const gap = Math.max(ctx.grid.badge.gap, ctx.stroke);
  const cut = (els: readonly Element[]) => dropScraps(ctx, clearOf(ctx, els, glyph, gap));
  return {
    page: part(cut([calPage(ctx, {}), calHeader(ctx)]), { origin: ctx.p(12, 12) }),
    rings: part([calRings(ctx)]),
    badge: part([...glyph], { origin: ctx.p(...origin) }),
  };
}

/**
 * Calendar-check: calendar.ts's page and rings with check.ts's mark in the date area (under the header at
 * 24, centred on the page below, where the header drops), as wide as circle-plus's mark where it fits.
 * The anchor for every calendar-* icon: page numbers, mark fitting and the corner badge cut live here.
 * Solid: the filled page with header and check cut out. Motion: the check draws on.
 */
export default defineIcon({
  id: 'calendar-check',
  tier: 'standard',
  tags: ['date', 'event', 'confirmed', 'scheduled', 'booked', 'done'],
  category: 'time',
  solid: true,
  parts: (ctx) => {
    const c = calMarkC(ctx);
    const f = fitOnCalendar(ctx, (g) => [sheetCheckAt(ctx, g, c)], (2 * markArm) / 15);
    return markedCalendar(ctx, [sheetCheckAt(ctx, f, c)], c);
  },
  motion: { recipes: [drawOn(['mark'])] },
});
