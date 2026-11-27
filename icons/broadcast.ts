import { arc, defineIcon, dot, part, type Ctx } from '@castalia/dsl';
import { is16 } from './wifi.ts';

/**
 * Broadcast (UI units, centrelines): a source disc at the centre and two pairs of arcs about it, one pair
 * opening left and one right, each arc spanning ±45° (antenna's waves without the mast, a touch wider, so
 * the mark radiates both ways; wifi fans up, rss fans from a corner).
 * 20 and up: disc r 2, arcs at 5 and 9 (counters of 2.25 and 2.5 at 24, 2.1 and 2.2 at 20).
 * 16: every counter needs a full 2.25, so the disc drops to 1.5 and the arcs go to 5 and 9.5.
 */
export function broadcastGeom(ctx: Ctx): { disc: number; radii: readonly [number, number]; span: number } {
  return is16(ctx) ? { disc: 1.5, radii: [5, 9.5], span: 45 } : { disc: 2, radii: [5, 9], span: 45 };
}

/** Broadcast: a centre disc sending two waves out to each side. No solid. */
export default defineIcon({
  id: 'broadcast',
  tier: 'standard',
  tags: ['live', 'stream', 'signal', 'transmit', 'radio', 'podcast', 'on air'],
  category: 'communication',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { disc, radii, span } = broadcastGeom(ctx);
    const c = p(12, 12);
    const pair = (r: number) => [arc(c, s(r), 180 - span, 180 + span), arc(c, s(r), -span, span)];
    return {
      source: part([dot(c, s(disc))], { origin: c }),
      'wave-inner': part(pair(radii[0]), { origin: c }),
      'wave-outer': part(pair(radii[1]), { origin: c }),
    };
  },
});
