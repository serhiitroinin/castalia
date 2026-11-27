import { defineIcon, part } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { PIN, pinElements, type PinPlace } from './map-pin-check.ts';
import { MAP, mapElements, type MapSheet } from './map.ts';

/** The pin, at 0.75 and centred, its point coming down onto the map; at 16 a touch smaller and higher, so the wider clearance leaves the band's floor whole. */
const placeFor = (k: number): PinPlace => (k > 2 ? { c: [12, 7.25], f: 0.7 } : { c: [12, 7.5], f: 0.75 });
/** map's sheet laid low: same width, a shallower band with a gentler zigzag, folds moved out to frame the pin. */
const SHEET: MapSheet = { ...MAP, t: 13, b: 21.25, folds: [7.5, 16.5], step: 2 };

/**
 * Map-pinned: map-pin's pin, at 0.75 (0.7 at 16), standing on map's folded sheet laid low as a band across the bottom; the
 * sheet is cut back the badge gap clear of the pin (camera's `clearOf`), so the pin stands in front of it. At 16
 * the pin drops its window (at 0.75 it would close up). No solid.
 */
export default defineIcon({
  id: 'map-pinned',
  tier: 'rich',
  tags: ['pinned location', 'saved place', 'destination', 'marker', 'map', 'waypoint'],
  category: 'maps',
  parts: (ctx) => {
    const { p, s, grid, stroke } = ctx;
    const k = stroke / s(1);
    const place = placeFor(k);
    const [outline, window] = pinElements(ctx, place);
    const tipY = place.c[1] + (PIN.tipY - PIN.c[1]) * place.f;
    return {
      map: part(clearOf(ctx, mapElements(ctx, SHEET), [outline!], Math.max(grid.badge.gap, stroke)), {
        origin: p(12, (SHEET.t + SHEET.b) / 2),
      }),
      pin: part(k > 2 ? [outline!] : [outline!, window!], { origin: p(12, tipY) }),
    };
  },
});
