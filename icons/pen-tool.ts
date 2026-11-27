import { circle, defineIcon, dot, line, part, path, roundedRect, type Ctx } from '@castalia/dsl';
import { drawOn } from './_motion.ts';

/**
 * The vector nib, upright (UI units, centrelines): a shield from a flat top at y 9 (x 5.5–18.5) curving in to a
 * point at (12, 21); a narrow holder block on top (x 9.25–14.75, y 3.5–9, small reach) sharing the shield's top edge; the
 * breather hole at (12, 14) with the slit running from it to just short of the point.
 */
const NIB = { top: 9, l: 5.5, r: 18.5, tip: 21, hole: 14, holeR: 1.5, holder: [9.25, 3.5, 5.5, 5.5] } as const;

function nib({ p, s }: Ctx) {
  const { top, l, r, tip } = NIB;
  const [x0, y0] = p(l, top);
  const [x1] = p(r, top);
  const [tx, ty] = p(12, tip);
  const c = (x: number, y: number) => p(x, y).join(' ');
  return path(
    `M${x0} ${y0}H${x1}C${c(r, top + 4.5)} ${c(15.25, tip - 3.5)} ${tx} ${ty}C${c(8.75, tip - 3.5)} ${c(l, top + 4.5)} ${x0} ${y0}Z`,
  );
}

/**
 * Pen-tool: the Bezier pen as an upright nib. The hole is a ring from 20 and a dot at 16, where a ring's counter
 * closes; the slit shows from 20. Strokes only, no solid. Reveal: the nib draws on.
 */
export default defineIcon({
  id: 'pen-tool',
  tier: 'standard',
  tags: ['vector', 'bezier', 'path', 'drawing', 'design', 'anchor'],
  category: 'text-editing',
  parts: (ctx) => {
    const { p, s, r } = ctx;
    const [hx, hy, hw, hh] = NIB.holder;
    const small = ctx.stroke / ctx.s(1) > 2;
    const hole = small ? dot(p(12, NIB.hole), s(1.75)) : circle(p(12, NIB.hole), s(NIB.holeR));
    return {
      holder: part([roundedRect(...p(hx, hy), s(hw), s(hh), r.detail)]),
      nib: part([
        nib(ctx),
        hole,
        line(p(12, NIB.hole + NIB.holeR), p(12, NIB.tip - 2.5), { min: 20 }),
      ]),
    };
  },
  motion: { recipes: [drawOn(['nib'], 'reveal')] },
});
