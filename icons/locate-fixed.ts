import { defineIcon } from '@castalia/dsl';
import { crosshairParts } from './locate.ts';

/**
 * Locate-fixed: locate's crosshair with a filled centre dot, the position found. Solid: the ring fills and the dot
 * is cut out of it as a disc (gear's hole rule); the ticks stay lines.
 */
export default defineIcon({
  id: 'locate-fixed',
  tier: 'standard',
  tags: ['my location', 'current location', 'crosshair', 'position', 'gps', 'found'],
  category: 'maps',
  solid: true,
  parts: (ctx) => crosshairParts(ctx, { fix: true }),
});
