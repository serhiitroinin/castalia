import { defineIcon, line, part, polyline, type Ctx, type Element } from '@castalia/dsl';
import { chevronPoints } from './chevron-right.ts';

/**
 * The markup mark `< />`: chevron-right's chevrons (arm 4.5, as folder-code's brackets) pointing out, their
 * boxes 7 either side of the centre, and a slash between them leaning right, nearer the closing bracket
 * as in a self-closing tag. The slash runs a little taller than the brackets (12 against 9).
 */
export function markup({ p }: Ctx): Element[] {
  const brackets = (['left', 'right'] as const).map((dir) =>
    polyline(chevronPoints(dir, 1, [12 + (dir === 'left' ? -7 : 7), 12], 0).map(([x, y]) => p(x, y))),
  );
  return [...brackets, line(p(14.5, 6), p(11, 18))];
}

/** Html: the `< />` markup mark. A glyph: no solid. */
export default defineIcon({
  id: 'html',
  tier: 'standard',
  glyph: true,
  tags: ['markup', 'code', 'web', 'tag', 'developer', 'frontend'],
  category: 'files',
  parts: (ctx) => {
    const [open, close, slash] = markup(ctx);
    return { open: part([open!]), slash: part([slash!]), close: part([close!]) };
  },
});
