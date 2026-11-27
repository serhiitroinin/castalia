import { defineIcon, line, part, path, polygon, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { dropScraps } from './calendar-check.ts';
import { strokeK } from './clock.ts';
import { HG } from './hourglass.ts';

/**
 * The hourglass sits this far right of centre (UI units), bars x 8–22, so the mirrored slash crosses its
 * upper bulb and the lower bulb stays whole instead of the slash lying along the glass walls through the waist.
 */
const DX = 3;

/** hourglass.ts's glass (same HG numbers), moved right by DX. */
function glass(ctx: Ctx): Element {
  const { p, s } = ctx;
  const w = strokeK(ctx);
  const { top, bottom, shoulder, waist, reach, neckReach } = HG;
  const l = HG.l + DX;
  const r = HG.r + DX;
  const c = (l + r) / 2;
  return polygon(
    [
      p(l, top),
      p(r, top),
      [...p(r, top + shoulder), s(reach)],
      [...p(c + w, waist), s(neckReach)],
      [...p(r, bottom - shoulder), s(reach)],
      p(r, bottom),
      p(l, bottom),
      [...p(l, bottom - shoulder), s(reach)],
      [...p(c - w, waist), s(neckReach)],
      [...p(l, top + shoulder), s(reach)],
    ],
    { fill: true },
  );
}

/** hourglass.ts's bars, moved right by DX. */
const bars = ({ p }: Ctx): Element[] => [
  line(p(HG.barL + DX, HG.top), p(HG.barR + DX, HG.top)),
  line(p(HG.barL + DX, HG.bottom), p(HG.barR + DX, HG.bottom)),
];

/** hourglass.ts's outline sand mound (crown a stroke of ink clear of the bottom bar), moved right by DX; from 20, as the slash crowds the lower bulb at 16. */
function sand(ctx: Ctx): Element {
  const k = strokeK(ctx);
  const drop = 1.75;
  const y = HG.bottom - 2 * k - 0.25 + drop;
  const l = HG.l + DX;
  const r = HG.r + DX;
  const c = (l + r) / 2;
  return path(transformPath(`M${l} ${y}Q${c} ${y - 2 * drop} ${r} ${y}`, { scale: ctx.s(1) }), { min: 20 });
}

/**
 * Hourglass-off: the hourglass crossed by an `off` slash running the other way from the set's (top right to
 * bottom left, corner to corner), with the hourglass moved 3 right. Through the centre either slash would
 * lie along two of the glass walls and leave a Z; here it crosses the upper bulb and right of the waist,
 * so the lower bulb, its sand and the upper left wall stay whole. Glass, bars and sand are cut back around
 * the slash with the badge gap (a stroke at 16), scraps under 2 units dropped. No solid. Motion: the slash
 * draws on.
 */
export default defineIcon({
  id: 'hourglass-off',
  tier: 'rich',
  tags: ['sand', 'timer', 'disabled', 'expired', 'paused', 'slash'],
  category: 'time',
  parts: (ctx) => {
    const { grid, stroke, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([b, a], [a, b]);
    const cut = (els: readonly Element[]) => dropScraps(ctx, clearOf(ctx, els, [slash], Math.max(grid.badge.gap, stroke)), 2);
    return {
      glass: part(cut([glass(ctx)]), { origin: p(12 + DX, 12) }),
      bars: part(cut(bars(ctx))),
      sand: part(cut([sand(ctx)])),
      off: part([slash]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
