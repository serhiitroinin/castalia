import { defineIcon, part, smoothClosed, type Vec } from '@castalia/dsl';

/** Half the width and half the height of the lemniscate (UI units, centrelines). */
const W = 9.25;
const H = 5;

/**
 * Infinity: one closed lemniscate crossing at the centre. Sampled from Bernoulli's lemniscate
 * (x = cos t / (1 + sin² t), y = x sin t), stretched to H tall so each lobe is a plump, nearly round loop rather
 * than a flat bow tie. No solid.
 */
export default defineIcon({
  id: 'infinity',
  tier: 'lean',
  glyph: true,
  tags: ['infinite', 'forever', 'loop', 'unlimited', 'endless', 'lemniscate'],
  category: 'shapes',
  parts: ({ p }) => {
    const n = 32;
    const pts: Vec[] = [];
    for (let i = 0; i < n; i++) {
      const t = (i / n) * 2 * Math.PI;
      const q = 1 + Math.sin(t) ** 2;
      const x = (Math.cos(t) / q) * W;
      const y = ((Math.sin(t) * Math.cos(t)) / q / 0.3536) * H;
      pts.push(p(12 + x, 12 - y));
    }
    return { loop: part([smoothClosed(pts)], { origin: p(12, 12) }) };
  },
});
