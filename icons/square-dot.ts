import { circle, defineIcon, dot, part } from '@castalia/dsl';
import { arrowBox } from './square-arrow-right.ts';

/** circle-dot's centre dot radius (ink): 4 at 20 and up, 3.5 at 16. */
const dotR = (k: number): number => (k > 2 ? 3.5 : 4);

/**
 * square.ts's box holding circle-dot's solid centre dot (git modified, a selected option). Solid: filled box
 * with a clear ring cut a stroke wide round the dot, the dot left standing, as on circle-dot.
 */
export default defineIcon({
  id: 'square-dot',
  tier: 'lean',
  tags: ['modified', 'square', 'dot', 'checkbox', 'selected', 'option'],
  category: 'shapes',
  solid: true,
  parts: (ctx) => {
    const { p, s, stroke, solid } = ctx;
    const r = dotR(stroke / s(1));
    const box = arrowBox(ctx);
    const mark = part([dot(p(12, 12), s(r))]);
    if (solid) return { box: part([...box.elements, circle(p(12, 12), s(r) + stroke, { hole: true })]), mark };
    return { box, mark };
  },
});
