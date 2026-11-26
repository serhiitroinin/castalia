import { defineIcon, part, polyline, roundedRect } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { scaledCheck } from './check.ts';

/**
 * Checkbox: squircle square 18×18 (reach 5) holding the `check` glyph at 0.6 scale (9 × 6.6),
 * centred, so it clears the box by more than a stroke at 16px. Solid: filled box, check cut out.
 */
export default defineIcon({
  id: 'square-check',
  tier: 'lean',
  tags: ['checkbox', 'checked', 'done', 'task', 'todo', 'selected'],
  category: 'actions',
  solid: true,
  parts: ({ p, s, r }) => {
    const [a, b, c] = scaledCheck(0.6);
    return {
      box: part([roundedRect(...p(3, 3), s(18), s(18), r.outer, { fill: true })]),
      check: part([polyline([p(...a!), [...p(...b!), s(1.2)], p(...c!)], { knock: true })]),
    };
  },
  motion: { recipes: [pop(['check'], 'state', 'check')] },
});
