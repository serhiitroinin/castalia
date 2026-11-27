import { arc, circle, defineIcon, dot, line, part, type Ctx, type Vec } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24 (1.25 at Display). */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The antenna (UI units, centrelines): a mast on the centre line from its head down to a short foot on the
 * live area's floor, and two pairs of arcs radiating left and right from the head, each spanning 80°.
 * 20 and up: the head is a small ring (r 1.75) at (12, 9); the arcs sit at 5 and 8 so every counter clears a stroke.
 * 16: the ring would close up, so the head is the mast's own round end and the arcs move in to 4.5 and 9.
 */
export function antennaGeom(ctx: Ctx) {
  return strokeK(ctx) > 2
    ? { head: [12, 9] as Vec, ring: 0, radii: [4.5, 9] as const, foot: { half: 3.375, y: 21.375 } }
    : { head: [12, 9] as Vec, ring: 1.75, radii: [5, 8] as const, foot: { half: 3.5, y: 21.25 } };
}

/** Antenna: a mast on a foot, its head sending two waves out to each side. No solid. */
export default defineIcon({
  id: 'antenna',
  tier: 'standard',
  tags: ['aerial', 'signal', 'broadcast', 'transmitter', 'radio', 'reception'],
  category: 'devices',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { head, ring, radii, foot } = antennaGeom(ctx);
    const h = p(...head);
    const span = 40;
    const waves = radii.flatMap((r) => [arc(h, s(r), 180 - span, 180 + span), arc(h, s(r), -span, span)]);
    return {
      mast: part([
        ring ? circle(h, s(ring)) : dot(h),
        line(p(head[0], head[1] + ring), p(head[0], foot.y)),
        line(p(12 - foot.half, foot.y), p(12 + foot.half, foot.y)),
      ]),
      waves: part(waves, { origin: h }),
    };
  },
});
