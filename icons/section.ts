import { defineIcon, part, path, transformPath } from '@castalia/dsl';

/**
 * The section sign § (UI units, centrelines), 7.75–16.25 wide and 2.75–21.25 tall. Two S strokes, the lower
 * one the upper turned half round about the centre: each opens in a hook at its outer end (the upper's tip on
 * the right at 5.75), crosses the middle on a diagonal and wraps round the far side into a bowl that tucks under
 * the other's diagonal, so the two bowls make the middle ring. Five strokes cross the centre column at 2.75,
 * ~8.4, ~15.6 and 21.25: a stroke of air or more at 16.
 */
const UPPER =
  'M16 5.75C15.6 3.9 14 2.75 12 2.75C9.6 2.75 7.9 4.1 7.9 6C7.9 8.9 16.1 9.3 16.1 12.9C16.1 14.3 15.2 15.3 13.9 15.9';
const LOWER = (() => {
  // the upper S turned 180° about (12, 12)
  const nums = UPPER.match(/-?\d+(\.\d+)?/g)!.map(Number);
  let i = 0;
  return UPPER.replace(/-?\d+(\.\d+)?/g, () => {
    const v = nums[i]!;
    const out = 24 - v;
    i++;
    return String(Math.round(out * 1000) / 1000);
  });
})();

/** Section: the section sign §, a page section's mark. Solid: the same mark (a glyph has nothing to fill). */
export default defineIcon({
  id: 'section',
  tier: 'standard',
  glyph: true,
  tags: ['section', 'section sign', 'legal', 'paragraph', 'typography', 'mark'],
  category: 'layout',
  solid: true,
  parts: ({ s }) => ({
    mark: part([path(transformPath(UPPER, { scale: s(1) })), path(transformPath(LOWER, { scale: s(1) }))]),
  }),
});
