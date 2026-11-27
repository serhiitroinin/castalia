import { circle, defineIcon, dot, line, part, type Ctx, type Element } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The crosshair (UI units, centrelines, about 12 12): a ring of `ringR` and four ticks on the axes running from the
 * ring out to the live area's edge, so ring and ticks read as one sight. At 16 the ring grows a little so the centre
 * dot keeps a stroke of air.
 */
export const crosshairR = (k: number): number => (k > 2 ? 6.5 : 6.25);
/** The centre dot of locate-fixed (radius, UI units): a filled disc, larger than a stroke dot. */
export const FIX_R = 2.25;

/**
 * The shared crosshair: ring (filled in solid, with the fix cut out of it as a disc) and four ticks; `fix` adds the
 * filled centre dot. Shared by locate and locate-fixed.
 */
export function crosshairParts(ctx: Ctx, { fix = false } = {}) {
  const { p, s, hw, solid } = ctx;
  const R = crosshairR(strokeK(ctx));
  const out = 10 - hw / s(1);
  const ticks: Element[] = [
    line(p(12, 12 - out), p(12, 12 - R)),
    line(p(12 + R, 12), p(12 + out, 12)),
    line(p(12, 12 + R), p(12, 12 + out)),
    line(p(12 - out, 12), p(12 - R, 12)),
  ];
  const ring: Element[] = [circle(p(12, 12), s(R), { fill: true })];
  const centre: Element[] = !fix ? [] : solid ? [circle(p(12, 12), s(FIX_R), { hole: true })] : [dot(p(12, 12), s(FIX_R))];
  return {
    ring: part([...ring, ...(solid ? centre : [])], { origin: p(12, 12) }),
    ticks: part(ticks, { origin: p(12, 12) }),
    ...(fix && !solid ? { fix: part(centre, { origin: p(12, 12) }) } : {}),
  };
}

/**
 * Locate: an empty crosshair, a ring with four ticks out to the edge, the position not yet found. Shares its
 * construction with locate-fixed (which adds the centre dot). No solid.
 */
export default defineIcon({
  id: 'locate',
  tier: 'standard',
  tags: ['crosshair', 'find me', 'position', 'gps', 'map', 'target'],
  category: 'maps',
  parts: (ctx) => crosshairParts(ctx),
});
