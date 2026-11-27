import { defineIcon, dot, line, part } from '@castalia/dsl';
import { SHIELD_MARK_Y, shieldOutline } from './shield.ts';

/** triangle-alert's exclamation (circle-alert's: stem 4.5, dot 3.05 below its end). */
const STEM = 4.5;
const DOT_GAP = 3.05;

/**
 * Shield-alert: the shield holding circle-alert's exclamation, its centrelines centred on the shield's mark line.
 * Solid: filled shield, stem and dot cut out.
 */
export default defineIcon({
  id: 'shield-alert',
  tier: 'standard',
  tags: ['security', 'warning', 'threat', 'danger', 'attention', 'unsafe'],
  category: 'security',
  solid: true,
  parts: (ctx) => {
    const { p, solid } = ctx;
    const top = SHIELD_MARK_Y - (STEM + DOT_GAP) / 2;
    return {
      shield: part([shieldOutline(ctx, { fill: true })], { origin: p(12, SHIELD_MARK_Y) }),
      mark: part([line(p(12, top), p(12, top + STEM), { knock: solid }), dot(p(12, top + STEM + DOT_GAP), undefined, { knock: solid })]),
    };
  },
});
