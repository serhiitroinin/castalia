import { defineIcon, line, part, polyline, roundedRect, type Ctx, type Element } from '@castalia/dsl';
import { chevronArm, chevronPoints, chevronShift, type ChevronDir } from './chevron-right.ts';
import { markArm } from './circle-plus.ts';

export type PanelSide = 'left' | 'right' | 'top' | 'bottom';

/**
 * Frame centreline: a landscape window, square-check's 3–21 across and 4.5–19.5 down (ink 19.5 × 16.5, close to the
 * landscape guide), reach 5. Landscape rather than square: it reads as a window. Every panel icon shares it.
 */
export const PANEL_FRAME = { x0: 3, y0: 4.5, x1: 21, y1: 19.5 } as const;

/** Strip depth (frame edge to divider, centrelines) as a share of the frame along its axis. */
export const PANEL_SHARE = 1 / 3;

const horizontal = (side: PanelSide): boolean => side === 'left' || side === 'right';
const leading = (side: PanelSide): boolean => side === 'left' || side === 'top';

/** Divider position along its axis for a strip on `side`. */
export function dividerAt(side: PanelSide, share: number = PANEL_SHARE): number {
  const [lo, hi] = horizontal(side) ? [PANEL_FRAME.x0, PANEL_FRAME.x1] : [PANEL_FRAME.y0, PANEL_FRAME.y1];
  const depth = (hi - lo) * share;
  return leading(side) ? lo + depth : hi - depth;
}

const nearEdge = (side: PanelSide): number =>
  horizontal(side) ? (leading(side) ? PANEL_FRAME.x0 : PANEL_FRAME.x1) : leading(side) ? PANEL_FRAME.y0 : PANEL_FRAME.y1;
const farEdge = (side: PanelSide): number =>
  horizontal(side) ? (leading(side) ? PANEL_FRAME.x1 : PANEL_FRAME.x0) : leading(side) ? PANEL_FRAME.y1 : PANEL_FRAME.y0;
const onAxis = (side: PanelSide, m: number): [number, number] => (horizontal(side) ? [m, 12] : [12, m]);

/** Centre of the main (non-strip) area. */
export function mainCentre(side: PanelSide, share: number = PANEL_SHARE): [number, number] {
  return onAxis(side, (dividerAt(side, share) + farEdge(side)) / 2);
}

/** Centre of the strip itself. */
export function stripCentre(side: PanelSide, share: number = PANEL_SHARE): [number, number] {
  return onAxis(side, (dividerAt(side, share) + nearEdge(side)) / 2);
}

/** The direction pointing from the strip into the main area (the way the panel expands). */
export const awayFrom: Record<PanelSide, ChevronDir> = { left: 'right', right: 'left', top: 'down', bottom: 'up' };

export const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/**
 * Chevron scale in the main area: chevron-right at 0.7 (circle-chevron's 0.8 crowds the 12-wide room), 0.6 at 16
 * so its ends keep clear of the divider and the frame.
 */
export const panelChevronScale = (ctx: Ctx): number => (is16(ctx) ? 0.6 : 0.7);
/**
 * x half-run: 0.6 × circle-plus's arm (a touch under circle-x's 0.75, the room is 12 × 15 not a ring). At 16 it
 * stays 2.25 so the x doesn't close into a blob, 2 in the shallower main area of a top or bottom strip.
 */
export const panelXRun = (ctx: Ctx, side: PanelSide): number =>
  is16(ctx) ? (horizontal(side) ? 2.25 : 2) : markArm * 0.6;

/** What sits in the main area: nothing, a chevron pointing away from the strip (`open`), or an x (close). */
export type PanelMark = 'none' | 'open' | 'x';

/**
 * Opt-in departures from the family default, for a variant that reads wrong with the mark in the main area.
 * Leaving every field out draws exactly the default.
 */
export interface PanelOptions {
  /** Strip depth as a share of the frame (default PANEL_SHARE). */
  readonly share?: number;
  /**
   * Where the mark sits: centred in the main area (default), centred in the strip, or straddling the divider with
   * the divider broken around it (`gap` units clear on each side of the mark's centre).
   */
  readonly at?: 'main' | 'strip' | 'divider' | 'edge';
  /** Divider break half-width when `at` is 'divider'. */
  readonly gap?: number;
  /** Chevron scale override. */
  readonly chevronScale?: number;
  /** x half-run override. */
  readonly xRun?: number;
}

/**
 * The panel family: the landscape frame split by one divider a third of the way in from `side`, plus an optional
 * mark centred in the main area. Solid (panel-left only): the frame fills and the main area is cut back out
 * (far corners r.inner), so the strip reads as the filled, active panel.
 */
export function panel(ctx: Ctx, side: PanelSide, mark: PanelMark = 'none', opts: PanelOptions = {}) {
  const { p, s, r, hw } = ctx;
  const { x0, y0, x1, y1 } = PANEL_FRAME;
  const share = opts.share ?? PANEL_SHARE;
  const at = opts.at ?? 'main';
  const d = dividerAt(side, share);
  const frame: Element[] = [roundedRect(...p(x0, y0), s(x1 - x0), s(y1 - y0), r.outer, { fill: true })];
  if (ctx.solid) {
    const inner = r.inner;
    const [ax0, ax1] = side === 'left' ? [d, x1] : side === 'right' ? [x0, d] : [x0, x1];
    const [ay0, ay1] = side === 'top' ? [d, y1] : side === 'bottom' ? [y0, d] : [y0, y1];
    const corners: [number, number, number, number] =
      side === 'left' ? [0, inner, inner, 0] : side === 'right' ? [inner, 0, 0, inner] : side === 'top' ? [0, 0, inner, inner] : [inner, inner, 0, 0];
    const [hx, hy] = p(ax0, ay0);
    const [hx1, hy1] = p(ax1, ay1);
    frame.push(roundedRect(hx + hw, hy + hw, hx1 - hx - 2 * hw, hy1 - hy - 2 * hw, corners, { hole: true }));
  }
  const k = opts.chevronScale ?? panelChevronScale(ctx);
  const away = leading(side) ? 1 : -1;
  const c =
    at === 'strip'
      ? // The chevron's box (not its shifted centre) centred in the strip.
        onAxis(side, stripCentre(side, share)[horizontal(side) ? 0 : 1] + (mark === 'open' ? away * k * chevronShift : 0))
      : at === 'divider'
        ? onAxis(side, d)
        : at === 'edge'
          ? onAxis(side, d + away * (opts.gap ?? 0) + away * k * (chevronArm / 2 + chevronShift))
          : mainCentre(side, share);
  let divider: Element[];
  if (at === 'divider' && mark !== 'none') {
    const g = opts.gap ?? 3;
    divider = horizontal(side)
      ? [line(p(d, y0), p(d, 12 - g)), line(p(d, 12 + g), p(d, y1))]
      : [line(p(x0, d), p(12 - g, d)), line(p(12 + g, d), p(x1, d))];
  } else {
    divider = [horizontal(side) ? line(p(d, y0), p(d, y1)) : line(p(x0, d), p(x1, d))];
  }
  const parts: Record<string, ReturnType<typeof part>> = {
    frame: part([...frame, ...(ctx.solid ? [] : divider)]),
  };
  if (mark === 'open') {
    const pts = chevronPoints(awayFrom[side], k, c).map(([x, y]) => p(x, y));
    parts.mark = part([polyline(pts)]);
  } else if (mark === 'x') {
    const D = opts.xRun ?? panelXRun(ctx, side);
    const [x, y] = c;
    parts.mark = part([line(p(x - D, y - D), p(x + D, y + D)), line(p(x + D, y - D), p(x - D, y + D))], { origin: p(x, y) });
  }
  return parts;
}

/** Sidebar on the left. Solid: the strip fills. */
export default defineIcon({
  id: 'panel-left',
  tier: 'lean',
  tags: ['sidebar', 'layout', 'drawer', 'navigation', 'window', 'left'],
  category: 'navigation',
  solid: true,
  parts: (ctx) => panel(ctx, 'left'),
});
