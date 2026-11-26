import { defineIcon, part, polyline, type Ctx } from '@castalia/dsl';

/** Corner bracket arm (UI units from the elbow) and elbow reach: focus's viewfinder corner (not exported, copied). */
export const CORNER = { arm: 6, reach: 3.5 } as const;

type Sign = 1 | -1;
/** The four corners as unit directions from the centre: top left, top right, bottom right, bottom left. */
const CORNERS: readonly (readonly [Sign, Sign])[] = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];

/**
 * Four corner brackets on square-check's 3–21 square. `out`: elbows on the square's corners, arms running back
 * along its edges (maximize). `in`: the same brackets turned inside out, elbows 6 in from each corner and arms
 * running out to the edges (minimize), so the pair morphs corner by corner.
 */
export function cornerBrackets({ p, s }: Pick<Ctx, 'p' | 's'>, way: 'out' | 'in') {
  const { arm, reach } = CORNER;
  return CORNERS.map(([dx, dy]) => {
    const ex = 12 + dx * 9;
    const ey = 12 + dy * 9;
    if (way === 'out') return polyline([p(ex, ey - dy * arm), [...p(ex, ey), s(reach)], p(ex - dx * arm, ey)]);
    const ix = ex - dx * arm;
    const iy = ey - dy * arm;
    return polyline([p(ix, ey), [...p(ix, iy), s(reach)], p(ex, iy)]);
  });
}

/** Maximize (enter full screen): four corner brackets at the corners, pointing out. No solid. */
export default defineIcon({
  id: 'maximize',
  tier: 'lean',
  glyph: true,
  tags: ['fullscreen', 'expand', 'enlarge', 'full screen', 'corners', 'window'],
  category: 'navigation',
  parts: (ctx) => ({ corners: part(cornerBrackets(ctx, 'out'), { origin: ctx.p(12, 12) }) }),
});
