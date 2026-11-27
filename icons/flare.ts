import { circle, defineIcon, dot, part, path, transformPath } from '@castalia/dsl';
import { n, type P } from './cloud.ts';

/** The glint (UI units): centre, arm length, and how far the pinched sides pass from the centre. */
const GLINT = { c: [9.25, 9.25] as P, arm: 6, waist: 1 };

/** A four-pointed glint: arms up, right, down and left, joined by sides that pinch in towards the centre. */
function glintD(): string {
  const { c, arm, waist } = GLINT;
  const tips: P[] = [
    [c[0], c[1] - arm],
    [c[0] + arm, c[1]],
    [c[0], c[1] + arm],
    [c[0] - arm, c[1]],
  ];
  const ctl: P[] = [
    [c[0] + waist, c[1] - waist],
    [c[0] + waist, c[1] + waist],
    [c[0] - waist, c[1] + waist],
    [c[0] - waist, c[1] - waist],
  ];
  return `M${n(tips[0]![0])} ${n(tips[0]![1])}${tips.map((_, i) => {
    const q = ctl[i]!;
    const t = tips[(i + 1) % 4]!;
    return `Q${n(q[0])} ${n(q[1])} ${n(t[0])} ${n(t[1])}`;
  }).join('')}Z`;
}

/**
 * Flare: a lens flare: a four-pointed glint high left, and down the diagonal from it a dot and a ring, as the
 * ghosts a bright light throws through a lens.
 */
export default defineIcon({
  id: 'flare',
  tier: 'standard',
  tags: ['lens flare', 'glare', 'light', 'sparkle', 'shine', 'photo'],
  category: 'weather',
  solid: false,
  parts: (ctx) => {
    const { p, s } = ctx;
    return {
      glint: part([path(transformPath(glintD(), { scale: s(1) }))], { origin: p(...GLINT.c) }),
      ghosts: part([dot(p(14.5, 14.5)), circle(p(18, 18), s(2.5))]),
    };
  },
});
