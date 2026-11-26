import { defineIcon, line, part, path, polyline, transformPath, type Ctx } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/** Tray: x 4–20, walls from y 13.25, floor at 20.5, bottom corners reach 4.5 (a soft bowl). */
const TRAY = { l: 4, r: 20, top: 13.25, floor: 20.5, reach: 4.5 } as const;
/** Arrow on x 12 from y 2.75, with arrow-right's 4.5 wings. */
const ARROW = { top: 2.75, bottom: 12.25, wing: 4.5 } as const;

/**
 * Where the solid band's top edge sits: the start of the corner curves, or lower than that if the
 * band would be thinner than two strokes (16px). Also bounds the arrow (one stroke of gap + margin).
 */
const band = (k: number): number => Math.min(TRAY.floor - TRAY.reach, TRAY.floor - 2 * k - 0.25);
/** Lowest point of the arrow at this stroke (UI units): 12.25, or 11 at 16px so the solid band keeps its gap. */
const arrowBottom = (k: number): number => Math.min(ARROW.bottom, band(k) - 2 * k - 0.25);

/**
 * The open-topped tray shared with `upload`. Outline: one U stroke. Solid: the floor closes into a
 * filled band (top edge at `band`), the walls above it stay drawn, so the silhouette is unchanged.
 */
export function tray({ s, p, solid, stroke }: Ctx) {
  const { l, r, top, floor, reach: k } = TRAY;
  const h = 0.2 * k;
  const wallEnd = floor - k;
  const curves = `V${wallEnd}C${l} ${floor - h} ${l + h} ${floor} ${l + k} ${floor}H${r - k}C${r - h} ${floor} ${r} ${floor - h} ${r} ${wallEnd}`;
  const T = (d: string): string => transformPath(d, { scale: s(1) });
  if (!solid) return [path(T(`M${l} ${top}${curves}V${top}`))];
  const y = band(stroke / s(1));
  return [path(T(`M${l} ${y}${curves}V${y}Z`), { fill: true }), line(p(l, top), p(l, y)), line(p(r, top), p(r, y))];
}

/** Arrow on x 12: `down` puts the head at the bottom of the span. The tip sits 0.5 past the shaft end, as on arrow-right. */
export function arrow({ p, s, stroke }: Ctx, down: boolean) {
  const { top, wing } = ARROW;
  const bottom = arrowBottom(stroke / s(1));
  const tip = down ? bottom : top;
  const back = down ? -wing : wing;
  const [a, b] = down ? [top, bottom - 0.5] : [top + 0.5, bottom];
  return [line(p(12, a), p(12, b)), polyline([p(12 - wing, tip + back), p(12, tip), p(12 + wing, tip + back)])];
}

/**
 * Arrow down into an open tray (a soft bowl, corner reach 4.5). The arrow is arrow-right's shaft and
 * 4.5 head turned down; its tip stops 1 above the wall tops (2.25 at 16px). Solid: the tray floor fills
 * as a band; the arrow stays a line.
 */
export default defineIcon({
  id: 'download',
  tier: 'standard',
  tags: ['save', 'import', 'receive', 'get', 'tray', 'arrow'],
  category: 'actions',
  solid: true,
  parts: (ctx) => ({
    tray: part(tray(ctx)),
    arrow: part(arrow(ctx, true)),
  }),
  motion: { recipes: [nudge('arrow', [0, 1])] },
});
