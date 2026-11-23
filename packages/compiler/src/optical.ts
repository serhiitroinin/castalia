import { optical } from '@castalia/rulebook';
import type { Element, ResolvedIcon } from '@castalia/dsl';
import type { OpticalPass, PassContext } from './types.js';

/**
 * Circle overshoot: circles/arcs flagged `overshoot` grow by the rulebook factor so they read
 * as large as flat-edged shapes, clamped so their ink enters the padding by at most `optical.bleed`.
 */
export const overshootPass: OpticalPass = {
  name: 'overshoot',
  spec(icon: ResolvedIcon, ctx: PassContext): ResolvedIcon {
    const { grid } = ctx;
    const lo = grid.padding - optical.bleed * grid.scale;
    const hi = grid.viewBox - lo;
    const grow = (el: Element): Element => {
      if ((el.kind !== 'circle' && el.kind !== 'arc') || !el.options.overshoot) return el;
      const hw = (el.options.weight === 'hairline' ? (grid.hairline ?? grid.stroke) : grid.stroke) / 2;
      const room = Math.min(el.c[0] - lo, hi - el.c[0], el.c[1] - lo, hi - el.c[1]) - hw;
      const r = Math.max(el.r, Math.min(el.r * optical.overshoot, room));
      return { ...el, r };
    };
    return { ...icon, parts: icon.parts.map((p) => ({ ...p, elements: p.elements.map(grow) })) };
  },
};

/**
 * Visual-centre nudge.
 * TODO(phase-3): measure the ink centroid (see @castalia/render pixel metrics) and translate
 * asymmetric glyphs (play, arrows, bells) toward the optical centre within ±0.5 UI units.
 */
export const visualCentrePass: OpticalPass = {
  name: 'visual-centre',
  geometry() {
    /* TODO(phase-3) */
  },
};

/**
 * Stroke-weight compensation at junction-dense areas.
 * TODO(phase-3): thin interior strokes when the 16px collision metric exceeds the rulebook budget.
 */
export const densityPass: OpticalPass = {
  name: 'density',
  geometry() {
    /* TODO(phase-3) */
  },
};

export const opticalPasses: readonly OpticalPass[] = [overshootPass, visualCentrePass, densityPass];
