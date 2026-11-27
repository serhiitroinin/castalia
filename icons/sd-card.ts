import { defineIcon, line, part, polygon, type Ctx, type Element } from '@castalia/dsl';
import { SIM } from './card-sim.ts';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24 (1.25 at Display). */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The SD card shares card-sim's portrait card (same box, same reaches) but is clipped at the top-LEFT
 * corner, and carries its contacts as a row of short upright strokes along the top edge instead of a chip
 * low down, so the two never read alike. The contacts sit a stroke apart and a stroke clear of
 * the clip and the right wall: three at 24 (x 10.25, 13.25, 16.25, from y 6.25); two at 16 and 20
 * (x 10.25, 14.75), where three would not clear each other, starting lower (y 8) to stay clear of the clip.
 * Contacts run 3.5 long at 24 and 4.5 at 16/20, so the pair reads as pins, not a pair of eyes.
 */
export const SD = { clip: 4.5, contactTop: 6.25, contactTopSmall: 8, contactLen: 3.5, contactLenSmall: 4.5 } as const;

/** The clipped card outline. */
export function sdCard(ctx: Ctx, options: { fill?: boolean } = {}) {
  const { p, s } = ctx;
  const { l, r, t, b, reach } = SIM;
  const { clip } = SD;
  return polygon(
    [
      [...p(l + clip, t), s(2)],
      [...p(r, t), s(reach)],
      [...p(r, b), s(reach)],
      [...p(l, b), s(reach)],
      [...p(l, t + clip), s(2)],
    ],
    options,
  );
}

/** The contact strokes. */
export function sdContacts(ctx: Ctx): Element[] {
  const { p } = ctx;
  const big = strokeK(ctx) < 1.6;
  const xs = big ? [10.25, 13.25, 16.25] : [10.25, 14.75];
  const y0 = big ? SD.contactTop : SD.contactTopSmall;
  const contactLen = big ? SD.contactLen : SD.contactLenSmall;
  return xs.map((x) => line(p(x, y0), p(x, y0 + contactLen)));
}

/** SD card: a portrait card clipped at the top left, with contacts along its top. No solid. */
export default defineIcon({
  id: 'sd-card',
  tier: 'standard',
  tags: ['memory card', 'storage', 'microsd', 'flash', 'camera', 'data'],
  category: 'devices',
  parts: (ctx) => ({
    card: part([sdCard(ctx)]),
    contacts: part(sdContacts(ctx)),
  }),
});
