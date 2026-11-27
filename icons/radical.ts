import { defineIcon, part, polyline } from '@castalia/dsl';

/**
 * The root sign √ with its bar (UI units, centrelines), one stroke: a short rising tick from (3, 13.5) to the
 * hook at (5.75, 12), a steep fall to the foot (9.5, 20), the long climb to the bar's start (14.5, 4) and the bar
 * on to x 21. Hook and foot at reach 1.2, the bar's corner at 1.5, so the joins stay soft but sharp enough to
 * read as a written sign.
 */
const ROOT = { tick: [3, 13.5], hook: [5.75, 12], foot: [9.5, 20], top: [14.5, 4], end: 21 } as const;

/** Radical: the square-root sign. A glyph: no solid. */
export default defineIcon({
  id: 'radical',
  tier: 'standard',
  glyph: true,
  tags: ['square root', 'root', 'math', 'formula', 'radix', 'calculate'],
  category: 'dev',
  parts: ({ p, s }) => {
    const { tick, hook, foot, top, end } = ROOT;
    return {
      sign: part([
        polyline([p(...tick), [...p(...hook), s(1.2)], [...p(...foot), s(1.2)], [...p(...top), s(1.5)], p(end, top[1])]),
      ]),
    };
  },
});
