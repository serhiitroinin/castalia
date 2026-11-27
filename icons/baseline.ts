import { defineIcon, line, part, polyline } from '@castalia/dsl';

/**
 * A stroked capital A standing on a baseline rule (UI units, centrelines): a wide, soft apex (12, 3.25) at
 * reach 2, feet 14 apart on y 15.5, the crossbar at 12 meeting both legs. The rule (4.5–19.5) at 19.75 is a
 * little narrower than the stance plus caps, and the feet clear it by more than a 16px stroke.
 */
const A = { apex: [12, 3.25], half: 7, foot: 15.5, bar: 12, rule: 19.75 } as const;

/** Baseline: a letter A on the baseline it sits on. A glyph: no solid. */
export default defineIcon({
  id: 'baseline',
  tier: 'lean',
  glyph: true,
  tags: ['text', 'typography', 'font', 'underline', 'alignment', 'letter'],
  category: 'text-editing',
  parts: ({ p, s }) => {
    const [ax, ay] = A.apex;
    const k = (A.bar - ay) / (A.foot - ay);
    const w = A.half * k;
    return {
      letter: part([
        polyline([p(ax - A.half, A.foot), [...p(ax, ay), s(2)], p(ax + A.half, A.foot)]),
        line(p(ax - w, A.bar), p(ax + w, A.bar)),
      ]),
      rule: part([line(p(4.5, A.rule), p(19.5, A.rule))]),
    };
  },
});
