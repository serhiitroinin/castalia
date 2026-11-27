import { ZODIAC, zodiacIcon } from './_zodiac.ts';

/**
 * Cancer ♋: two claws turned half a turn from each other. Each is a small ring (r 2.5) with a tail that
 * leaves its outer side and sweeps across the glyph; the lower claw is the upper one rotated 180° about the
 * centre.
 */
const R = 2.5;
export default zodiacIcon('zodiac-cancer', ['cancer', 'crab'], () => {
  const { left: l, right: r, top: t } = ZODIAC;
  const cx = l + 3.5;
  const cy = 9.25;
  const ring = (x: number, y: number) => `M${x} ${y - R}A${R} ${R} 0 1 1 ${x} ${y + R}A${R} ${R} 0 1 1 ${x} ${y - R}`;
  // Upper claw: ring on the left, its tail from the ring's top arching right and dropping to the cap of the ring row.
  const upper = `M${cx} ${cy - R}C${cx + 2.5} ${t - 0.6} ${r - 2.5} ${t - 0.4} ${r} ${cy + 0.5}`;
  const ox = 24 - cx;
  const oy = 24 - cy;
  const lower = `M${ox} ${oy + R}C${ox - 2.5} ${24 - t + 0.6} ${l + 2.5} ${24 - t + 0.4} ${l} ${oy - 0.5}`;
  return [ring(cx, cy), upper, ring(ox, oy), lower];
});
