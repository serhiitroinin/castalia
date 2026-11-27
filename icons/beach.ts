import { defineIcon, line, part, path, transformPath, type Vec } from '@castalia/dsl';
import { sineD } from './wave-sine.ts';

/** Canopy centre, radius and tilt (degrees, negative leans left) of the parasol. */
const PARASOL = { c: [11.5, 10.5] as Vec, R: 7.75, tilt: -22 } as const;

/** The shoreline: one sine wave across the floor. */
const SAND = { x0: 2.75, x1: 21.25, y: 20.25, amp: 0.75 } as const;

/**
 * The parasol canopy (UI units, upright about `c`): a dome of radius `R` over three scallops along its rim.
 */
function canopyD([cx, cy]: Vec, R: number): string {
  const r = R / 3;
  const x0 = cx - R;
  const x1 = cx + R;
  const arcs = [2, 1, 0].map((i) => `A${r} ${r} 0 0 0 ${x0 + i * 2 * r} ${cy}`).join('');
  return `M${x0} ${cy}A${R} ${R} 0 0 1 ${x1} ${cy}${arcs}Z`;
}

/**
 * Beach: a beach parasol leaning to the left, its pole planted in the sand, and a gentle wave of shoreline across
 * the bottom. No solid.
 */
export default defineIcon({
  id: 'beach',
  tier: 'standard',
  tags: ['parasol', 'summer', 'vacation', 'sand', 'seaside', 'holiday'],
  category: 'maps',
  parts: ({ p, s }) => {
    const { c, R, tilt } = PARASOL;
    const a = (tilt * Math.PI) / 180;
    // The pole runs down the tilted axis from the middle scallop's crown to where it meets the sand's curve.
    const along = (t: number): Vec => [c[0] - Math.sin(a) * t, c[1] + Math.cos(a) * t];
    const sand = (x: number): number => SAND.y - SAND.amp * Math.sin((2 * Math.PI * (x - SAND.x0)) / (SAND.x1 - SAND.x0));
    let t = SAND.y - c[1];
    for (let i = 0; i < 20; i++) t = (sand(along(t)[0]) - c[1]) / Math.cos(a);
    const foot = along(t);
    const top = along(-R / 3);
    return {
      parasol: part(
        [path(transformPath(canopyD(c, R), { rotate: tilt, about: c, scale: s(1) })), line(p(...top), p(...foot))],
        { origin: p(...foot) },
      ),
      sand: part([path(transformPath(sineD(SAND.x0, SAND.x1, SAND.y, SAND.amp, 1), { scale: s(1) }))], { origin: p(12, SAND.y) }),
    };
  },
});
