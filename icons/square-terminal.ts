import { defineIcon, part } from '@castalia/dsl';
import { arrowBox } from './square-arrow-right.ts';
import { prompt, type Prompt } from './terminal.ts';

/**
 * The boxed prompt (UI units, centrelines): terminal's `>_` shrunk into square.ts's box (3–21, reach 5), chevron
 * at circle-chevron's 0.8 at 20/24 and 0.7 at 16, where the box's inner air is a stroke narrower. The pair sits
 * left of centre and a little high so the baseline cursor balances the chevron.
 */
const BOXED: Prompt = { k: 0.8, l: 7, r: 16.75, cy: 11.25, gap: 2 };
const BOXED_16: Prompt = { k: 0.7, l: 7.5, r: 16.5, cy: 11.25, gap: 1.75 };

/** Square-terminal: square.ts's box holding terminal's `>_`. No solid, per its concept entry. */
export default defineIcon({
  id: 'square-terminal',
  tier: 'lean',
  tags: ['terminal', 'console', 'shell', 'command line', 'prompt', 'cli'],
  category: 'dev',
  parts: (ctx) => {
    const [chevron, cursor] = prompt(ctx, ctx.stroke / ctx.s(1) > 2 ? BOXED_16 : BOXED);
    return { box: arrowBox(ctx), prompt: part([chevron, cursor]) };
  },
});
