import { defineIcon, part, path, type Ctx } from '@castalia/dsl';
import { pulse } from './_motion.ts';

/**
 * Spoke ends, UI units from the centre: the outer end puts the ink on the circle keyline (10 − half a stroke).
 * The inner end sits at 5 from 20px; 16 (stroke 2.25) starts them at 6 so neighbours stay a stroke apart.
 */
const spokeSpan = (k: number): [number, number] => [k > 2 ? 6 : 5, 10 - k / 2];

/**
 * The four spoke pairs, each a pair of opposite spokes (one stroke path): vertical, then clockwise every 45°.
 * Pairs rather than eight separate spokes keep the lean budget and let the loop sweep round twice per cycle.
 */
const PAIRS = ['vertical', 'rising', 'horizontal', 'falling'] as const;

/** Spoke pair `i` (0 = 12 and 6 o'clock, then clockwise by 45°) as its own part. */
export function spokePair({ p, s, stroke }: Ctx, i: number) {
  const [a, b] = spokeSpan(stroke / s(1));
  const t = (i * Math.PI) / 4;
  const at = (r: number) => p(12 + r * Math.sin(t), 12 - r * Math.cos(t)).map((n) => +n.toFixed(4)).join(' ');
  return part([path(`M${at(b)} L${at(a)} M${at(-a)} L${at(-b)}`)], { origin: p(12, 12) });
}

/**
 * Radial spinner: eight equal spokes round an open centre, one every 45° from 12 o'clock. A status glyph: no
 * solid. Motion: the spoke pairs fade in turn, clockwise, on loop.
 */
export default defineIcon({
  id: 'loader',
  tier: 'lean',
  glyph: true,
  tags: ['loading', 'spinner', 'progress', 'waiting', 'busy', 'pending'],
  category: 'status',
  parts: (ctx) => Object.fromEntries(PAIRS.map((n, i) => [n, spokePair(ctx, i)])),
  motion: { recipes: [pulse(PAIRS, 'opacity', 'spin')] },
});
