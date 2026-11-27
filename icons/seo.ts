import { circle, defineIcon, line, part, type Ctx, type Element } from '@castalia/dsl';

/** Stroke in 24-unit space is 2.25 at 16px. */
const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/**
 * Search's magnifier, enlarged (ring r 7.75 at (10.5, 10.5), handle at 45° out to 21), with a rising bar chart
 * standing inside the lens on a shared baseline (UI units, centrelines). Bars sit two strokes of centreline
 * apart and two strokes inside the ring: three bars from 20, two at 16.
 */
const C = 10.5;
const R = 7.75;
const TIP = 21;

function bars(ctx: Ctx): Element[] {
  const { p, stroke, s } = ctx;
  const g = (2 * stroke) / s(1);
  const base = C + 2.25;
  const spec: [number, number][] = is16(ctx)
    ? [
        [-g / 2, 0.25],
        [g / 2, -2.25],
      ]
    : [
        [-g, 0.75],
        [0, -0.75],
        [g, -2.25],
      ];
  return spec.map(([dx, top]) => line(p(C + dx, base), p(C + dx, C + top)));
}

/** SEO: a magnifier over a climbing bar chart, search ranking. No solid. */
export default defineIcon({
  id: 'seo',
  tier: 'standard',
  tags: ['search engine', 'ranking', 'optimization', 'marketing', 'keywords', 'traffic'],
  category: 'dev',
  parts: (ctx) => {
    const { p, s } = ctx;
    const rim = C + R * Math.SQRT1_2 + 0.25;
    return {
      lens: part([circle(p(C, C), s(R)), line(p(rim, rim), p(TIP, TIP))]),
      bars: part(bars(ctx)),
    };
  },
});
