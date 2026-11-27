import { defineIcon, line, part, path, polyline, type Ctx } from '@castalia/dsl';
import { clearOf } from './camera.ts';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * Graduation-cap: the mortarboard as a flat diamond seen at an angle, the skullcap hanging beneath it as a band
 * that curves round at the bottom, and the tassel dropping from the board's right corner. At 16 the band narrows to
 * clear the tassel and the outline drops the board's front edge. Solid: board and band fill, the board's front edge cut between them.
 */
export default defineIcon({
  id: 'graduation-cap',
  tier: 'rich',
  tags: ['education', 'school', 'graduate', 'university', 'degree', 'student'],
  category: 'maps',
  solid: true,
  parts: (ctx) => {
    const { p, s, solid } = ctx;
    const v = (x: number, y: number, r = 0): [number, number, number] => [...p(x, y), s(r)];
    const P = (x: number, y: number) => p(x, y).join(' ');
    const bx = strokeK(ctx) > 2 ? 7.25 : 6.75;
    // Where the band's sides meet the board's lower edges.
    const by = 8.5 + ((bx - 2.75) / 9.25) * 5;
    // One outline: the board's back edges running on into the band's sides and round its curved foot.
    const shell = path(
      `M${P(bx, by)}L${P(2.75, 8.5)}L${P(12, 3.5)}L${P(21.25, 8.5)}L${P(24 - bx, by)}L${P(24 - bx, 16)}Q${P(12, 20.5)} ${P(bx, 16)}Z`,
      { fill: true },
    );
    // The board's front edge, a V across the band; in the outline trimmed to meet the band's sides, and dropped at 16
    // where the joins would clot.
    const front = polyline([v(bx, by), v(12, 13.5, 1.2), v(24 - bx, by)], solid ? { knock: true } : {});
    const sides = [line(p(bx, by), p(bx, 16)), line(p(24 - bx, by), p(24 - bx, 16))];
    const small = strokeK(ctx) > 2;
    const cap = solid ? [shell, front] : small ? [shell] : [shell, ...clearOf(ctx, [front], sides, 0)];
    return {
      cap: part(cap, { origin: p(12, 12) }),
      tassel: part([line(p(21.25, 8.5), p(21.25, 14.5))], { origin: p(21.25, 8.5) }),
    };
  },
});
