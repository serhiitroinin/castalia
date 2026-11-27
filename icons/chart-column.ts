import { defineIcon, line, part, polygon, polyline, type Ctx, type Element, type ElementOptions } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { axes, FRAME, PLOT } from './chart-trend.ts';

type Pt = readonly [number, number];

/**
 * The family's bar: 4.5 wide (UI units, centrelines), standing shoulder to shoulder with its neighbours so they
 * share walls. With the 16px stroke (2.25) a 4.5 bar keeps a 2.25 counter, the minimum gap, and three bars fit
 * between the axes; bars with gaps between them would not. Tops round off at reach 2 (45% of the width).
 */
export const BAR = { width: 4.5, reach: 2 } as const;

/** chart-column's bar tops over the x axis: medium, tall, short. Shared with chart-bar-stacked. */
export const COLUMN_TOPS = [10, 4.5, 11.5] as const;

export interface Skyline {
  /** Left wall of the first bar. */
  readonly x0: number;
  /** Floor the bars stand on. */
  readonly floor: number;
  /** Top of each bar. */
  readonly tops: readonly number[];
  /** Closed: the outline runs along the floor (no axis under it), its bottom corners at the bar reach. */
  readonly closed?: boolean;
  /** Maps a skyline point (drawn upright) to the icon, e.g. to lay the bars on their side. */
  readonly map?: (pt: Pt) => Pt;
}

/**
 * Bars side by side as one outline (a stepped skyline) plus the inner walls between neighbours. Open, it stands on
 * the frame's x axis; closed, it carries its own floor. Solid: the outline fills and the walls are cut out, so the
 * bars read as separate filled bars.
 */
export function skyline({ p, s }: Ctx, spec: Skyline, options: ElementOptions = {}): Element[] {
  const { x0, floor, tops, closed = false, map = (pt) => pt } = spec;
  const W = BAR.width;
  const R = s(BAR.reach);
  const at = (x: number, y: number, reach?: number) => {
    const [mx, my] = map([x, y]);
    return reach === undefined ? p(mx, my) : ([...p(mx, my), reach] as const);
  };
  const n = tops.length;
  const xN = x0 + n * W;
  const pts: (readonly [number, number] | readonly [number, number, number])[] = [];
  pts.push(at(x0, floor, closed ? R : undefined));
  pts.push(at(x0, tops[0]!, R));
  for (let i = 0; i < n - 1; i++) {
    const x = x0 + (i + 1) * W;
    const a = tops[i]!;
    const b = tops[i + 1]!;
    if (a === b) continue;
    // A taller neighbour: concave foot first, then its rounded shoulder; a shorter one the other way round.
    pts.push(at(x, a, b < a ? 0 : R));
    pts.push(at(x, b, b < a ? R : 0));
  }
  pts.push(at(xN, tops[n - 1]!, R));
  pts.push(at(xN, floor, closed ? R : undefined));
  const outline = closed ? polygon(pts, { ...options, fill: true }) : polyline(pts, options);
  const walls = tops.slice(0, -1).map((a, i) => {
    const x = x0 + (i + 1) * W;
    const [tx, ty] = map([x, Math.max(a, tops[i + 1]!)]);
    const [fx, fy] = map([x, floor]);
    return line(p(tx, ty), p(fx, fy), { knock: true });
  });
  return [outline, ...walls];
}

/** The axed column chart's bars: on the x axis, first wall at the plot's left. */
export const columnBars = (ctx: Ctx, tops: readonly number[] = COLUMN_TOPS) =>
  skyline(ctx, { x0: PLOT.left, floor: FRAME.floor, tops });

/** Column chart: the family frame with three shoulder-to-shoulder bars standing on the x axis. No solid. */
export default defineIcon({
  id: 'chart-column',
  tier: 'standard',
  tags: ['column chart', 'bar chart', 'histogram', 'analytics', 'statistics', 'data'],
  category: 'data-charts',
  parts: (ctx) => ({
    axes: part([axes(ctx)]),
    bars: part(columnBars(ctx), { origin: ctx.p(13.75, FRAME.floor) }),
  }),
  motion: { recipes: [pop(['bars'], 'reveal', 'rise')] },
});
