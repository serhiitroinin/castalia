import { defineIcon, part, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { chevronArm, chevronPoints } from './chevron-right.ts';
import { strokeK } from './file-check.ts';

/**
 * The code pair `< >` (UI units): two of chevron-right's chevrons pointing out, at scale `k` (1.3: arm 5.85,
 * 11.7 tall, the dev family's cap height), each box `spread` × k from the centre: the open ends sit 5.85
 * apart, the tips 3.2 from the canvas sides. Closer than the usual wide-set pair, which also keeps it clear
 * of the reference drawings.
 */
export const CODE = { k: 1.3, spread: 4.5 } as const;

/** Cap height of the dev glyphs (UI units, centrelines): the code chevrons' height. braces and brackets match it. */
export const CODE_CAP = 2 * chevronArm * CODE.k;

/**
 * `< >` centred on `c` at scale `k`: chevron-right's chevrons, boxes `spread` × k either side, pushed further
 * apart where the open ends would come within `air` of ink (default a stroke and a quarter for snapping).
 * Shared by code-xml, code-circle and file-code.
 */
export function chevrons(ctx: Ctx, k: number = CODE.k, c: Vec = [12, 12], spread: number = CODE.spread, air?: number): Element[] {
  const { p } = ctx;
  const sk = strokeK(ctx);
  const a = chevronArm * k;
  const d = Math.max(spread * k, (a + sk + (air ?? sk + 0.25)) / 2);
  return (['left', 'right'] as const).map((dir) =>
    polyline(chevronPoints(dir, k, [c[0] + (dir === 'left' ? -d : d), c[1]], 0).map(([x, y]) => p(x, y))),
  );
}

/**
 * Code: the `< >` pair, chevron-right's chevrons grown to the dev family's cap height. A glyph: no solid.
 * Motion: on hover the two chevrons step apart.
 */
export default defineIcon({
  id: 'code',
  tier: 'lean',
  glyph: true,
  tags: ['developer', 'programming', 'source', 'brackets', 'markup', 'coding'],
  category: 'dev',
  parts: (ctx) => {
    const [open, close] = chevrons(ctx);
    return { open: part([open!]), close: part([close!]) };
  },
  motion: {
    recipes: [{ name: 'spread', trigger: 'hover', tracks: [...nudge('open', [-1, 0]).tracks, ...nudge('close', [1, 0]).tracks] }],
  },
});
