import { defineIcon, line, part, polyline, type Ctx, type Element } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { chevronArm, chevronPoints } from './chevron-right.ts';
import { CODE } from './code.ts';

/**
 * The prompt `>_` (UI units, centrelines): chevron-right's chevron at scale `k` (no optical shift), its ends on
 * x `l`, and the cursor, an underscore on the chevron's baseline (its lower end, y `cy + arm`) from a `gap` past
 * the tip to x `r`. The pair is set like text, cursor on the baseline, not dropped below the chevron.
 */
export interface Prompt {
  readonly k: number;
  readonly l: number;
  readonly r: number;
  readonly cy: number;
  readonly gap: number;
}

/** The bare prompt: code's cap height (k 1.3, 11.7 tall), spanning 4.5–20.5 (the chevron's mass pulls left), its middle a touch above centre. */
export const PROMPT: Prompt = { k: CODE.k, l: 4.5, r: 20.5, cy: 11.25, gap: 2.5 };

/** `>_` as two strokes: [chevron, cursor]. Shared by square-terminal. */
export function prompt({ p }: Pick<Ctx, 'p'>, { k, l, r, cy, gap }: Prompt): [Element, Element] {
  const a = chevronArm * k;
  const chevron = polyline(chevronPoints('right', k, [l + a / 2, cy], 0).map(([x, y]) => p(x, y)));
  const cursor = line(p(l + a + gap, cy + a), p(r, cy + a));
  return [chevron, cursor];
}

/**
 * Terminal: the prompt `>_` alone, no window frame (square-terminal is the framed one). A glyph: no solid, though
 * the concept entry asks for one; a frameless mark has nothing to fill. Motion: on hover the chevron steps forward.
 */
export default defineIcon({
  id: 'terminal',
  tier: 'lean',
  glyph: true,
  tags: ['console', 'prompt', 'shell', 'command line', 'cli', 'bash'],
  category: 'dev',
  parts: (ctx) => {
    const [chevron, cursor] = prompt(ctx, PROMPT);
    return { chevron: part([chevron]), cursor: part([cursor]) };
  },
  motion: { recipes: [nudge('chevron', [1, 0])] },
});
