import { defineIcon, line, part, polyline } from '@castalia/dsl';

/**
 * baseline's letter A turned over its rule (UI units, centrelines): the rule (4.5–19.5) on top at y 4.25, the
 * A below with its soft apex (reach 2) at 8.5 and feet 14 apart on 20.75, the crossbar 8.75 below the apex as
 * on baseline. The apex clears the rule by baseline's 4.25.
 */
const A = { rule: 4.25, apex: [12, 8.5], half: 7, foot: 20.75, bar: 17.25 } as const;

/** Overline: a letter A under a rule. A glyph: no solid. */
export default defineIcon({
  id: 'overline',
  tier: 'lean',
  glyph: true,
  tags: ['overscore', 'text decoration', 'top line', 'typography', 'format', 'font'],
  category: 'text-editing',
  parts: ({ p, s }) => {
    const [ax, ay] = A.apex;
    const k = (A.bar - ay) / (A.foot - ay);
    const w = A.half * k;
    return {
      rule: part([line(p(4.5, A.rule), p(19.5, A.rule))]),
      letter: part([
        polyline([p(ax - A.half, A.foot), [...p(ax, ay), s(2)], p(ax + A.half, A.foot)]),
        line(p(ax - w, A.bar), p(ax + w, A.bar)),
      ]),
    };
  },
});
