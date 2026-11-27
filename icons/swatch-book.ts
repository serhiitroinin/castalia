import { defineIcon, dot, elementGeometry, geometry as G, part, path, polygon, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { dropScraps } from './calendar-check.ts';
import { inkFill } from './square-half.ts';

/** The pivot (UI units) the strips fan out from, near the foot of the upright strip. */
const PIVOT = [18, 16.5] as const;
/** One strip, upright, about the pivot: half width, reach above the pivot (to the far end) and below it (the foot). */
const HALF = 3.25;
const UP = 13.5;
/** How much further the turned strips reach than the upright one, so more of each shows past the strip in front. */
const LONGER = 2.5;
/** `deg`'s strip length above the pivot. */
const up = (deg: number): number => (deg === 0 ? UP : UP + LONGER);
const DOWN = 3.5;
/** The colour chip at each strip's far end: how far it runs down the strip. */
const CHIP = 3;
/** Strip corners (joint scale) and the turn between neighbouring strips. */
const REACH = 2;
const TURN = -45;

/** A point given in a strip's own frame (x across, y along, pivot at 0,0, far end up) turned `deg` clockwise. */
const turn = (deg: number, x: number, y: number): Vec => {
  const a = (deg * Math.PI) / 180;
  return [PIVOT[0] + x * Math.cos(a) - y * Math.sin(a), PIVOT[1] + x * Math.sin(a) + y * Math.cos(a)];
};

/** `q` (UI) in `deg`'s strip frame: x across the strip, y along it. */
const local = (deg: number, q: Vec): Vec => {
  const a = (deg * Math.PI) / 180;
  const dx = q[0] - PIVOT[0];
  const dy = q[1] - PIVOT[1];
  return [dx * Math.cos(a) + dy * Math.sin(a), -dx * Math.sin(a) + dy * Math.cos(a)];
};

/** How far (UI) a back strip's ink keeps from the strip in front, centre to centre: one stroke plus the badge gap (a stroke of air at 16, where the gap alone merges). */
const margin = (ctx: Ctx): number => (Math.max(ctx.grid.badge.gap, ctx.stroke) + ctx.stroke) / ctx.s(1);

/**
 * `deg`'s strip outline and its chip as polygons with squircle corners at the far end. A back strip's chip is cut,
 * before it is filled, along the side of the strip just in front of it (less the margin), so its fill ends on a
 * stroked edge rather than in a staircase of clipped stroke caps.
 */
function strip(ctx: Ctx, deg: number) {
  const { p, s } = ctx;
  const L = up(deg);
  const v = (x: number, y: number, r: number): [Vec, number] => [turn(deg, x, y), r];
  const at = ([q, r]: [Vec, number]) => [...p(...q), s(r)] as [number, number, number];
  let chip = [v(-HALF, -L, REACH), v(HALF, -L, REACH), v(HALF, -L + CHIP, 0), v(-HALF, -L + CHIP, 0)];
  if (deg !== 0) {
    const side = (q: Vec) => -HALF - margin(ctx) - local(deg - TURN, q)[0];
    chip = chip.flatMap(([q, r], i): [Vec, number][] => {
      const [b] = chip[(i + 1) % chip.length]!;
      const [fa, fb] = [side(q), side(b)];
      const keep: [Vec, number][] = fa >= 0 ? [[q, r]] : [];
      if (fa >= 0 !== fb >= 0) keep.push([G.lerp(q, b, fa / (fa - fb)), 0]);
      return keep;
    });
  }
  return {
    body: polygon([v(-HALF, -L, REACH), v(HALF, -L, REACH), v(HALF, DOWN, REACH), v(-HALF, DOWN, REACH)].map(at)),
    chip: polygon(chip.map(at)),
  };
}

/**
 * `els` with what lies under the strips turned to `fronts` hidden: every stretch inside a front strip, or within the
 * badge gap of its ink, removed; scraps under two units dropped.
 */
function behind(ctx: Ctx, els: readonly Element[], fronts: readonly number[]): Element[] {
  const { grid, s } = ctx;
  const m = margin(ctx) - 1e-3;
  const hidden = (q: Vec): boolean =>
    fronts.some((deg) => {
      const [x, y] = local(deg, [q[0] / s(1), q[1] / s(1)]);
      return Math.abs(x) < HALF + m && y > -up(deg) - m && y < DOWN + m;
    });
  const cut = els.flatMap((el): Element[] => {
    const kept = elementGeometry(el, grid).flatMap((sp) => G.removeIntervals(sp, G.insideIntervals(sp, hidden)));
    return kept.length ? [path(G.subpathsToD(kept))] : [];
  });
  return merge(ctx, dropScraps(ctx, cut, 2));
}

/** `els` as one path, so a card costs one element of the detail budget however many strokes its fill takes. */
function merge(ctx: Ctx, els: readonly Element[]): Element[] {
  const sps = els.flatMap((el) => elementGeometry(el, ctx.grid));
  return sps.length ? [path(G.subpathsToD(sps))] : [];
}

/**
 * Swatch-book: three colour strips fanned from one pin at the lower left, the swatch-book's picture. The front strip
 * stands upright with the pin near its foot; the next turns 45° and the last 90° (lying flat along the bottom), each
 * hidden behind those in front of it with the badge gap. Every strip ends in a filled colour chip (square-half's
 * fill), so the far ends read as three samples. No solid.
 */
export default defineIcon({
  id: 'swatch-book',
  tier: 'standard',
  tags: ['swatches', 'color swatch', 'pantone', 'samples', 'palette', 'shades'],
  category: 'design',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const k = stroke / s(1);
    const card = (deg: number): Element[] => {
      const { body, chip } = strip(ctx, deg);
      return [body, ...inkFill(ctx, [chip])];
    };
    const fronts = [0, TURN];
    const parts = {
      back: part(behind(ctx, card(2 * TURN), fronts)),
      mid: part(behind(ctx, card(TURN), fronts.slice(0, 1))),
      front: part(merge(ctx, card(0))),
    };
    // At 16 the strip's inside is three pixels wide: a pin there only greys into the sides, so it is left out.
    return k > 2 ? parts : { ...parts, pin: part([dot(p(...PIVOT), s(1.25), { knock: true })]) };
  },
});
