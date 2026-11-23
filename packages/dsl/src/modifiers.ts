import type { GridTokens, ModifierName } from '@castalia/rulebook';
import type { Element } from './elements.js';
import type { Vec } from './geometry.js';
import { arc, circle, dot, line, polygon, polyline, roundedRect } from './primitives.js';

/**
 * Glyphs for the closed modifier vocabulary, drawn in a unit space ([-1, 1] = badge radius)
 * around the rulebook badge centre. `off` is special: a full-icon diagonal slash.
 */
export function modifierGlyph(modifier: ModifierName, grid: GridTokens): Element[] {
  const [cx, cy] = grid.badge.center;
  const h = grid.badge.radius;
  const P = (x: number, y: number): Vec => [cx + x * h, cy + y * h];
  const arrow = (rot: number): Element[] => {
    // Arrow pointing up in unit space, rotated by `rot` quarter turns clockwise.
    const R = (x: number, y: number): Vec => {
      const a = (rot * Math.PI) / 2;
      return P(x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a));
    };
    return [line(R(0, 1), R(0, -1)), polyline([R(-0.65, -0.35), R(0, -1), R(0.65, -0.35)])];
  };
  switch (modifier) {
    case 'plus':
      return [line(P(-1, 0), P(1, 0)), line(P(0, -1), P(0, 1))];
    case 'minus':
      return [line(P(-1, 0), P(1, 0))];
    case 'x':
      return [line(P(-0.75, -0.75), P(0.75, 0.75)), line(P(0.75, -0.75), P(-0.75, 0.75))];
    case 'check':
      return [polyline([P(-1, 0.05), P(-0.3, 0.75), P(0.9, -0.55)])];
    case 'alert':
      return [line(P(0, -1), P(0, 0.25)), dot(P(0, 0.95), grid.dot * 0.9)];
    case 'lock':
      return [
        roundedRect(cx - 0.9 * h, cy - 0.1 * h, 1.8 * h, 1.15 * h, grid.radii.detail),
        arc(P(0, -0.4), 0.55 * h, 180, 360),
      ];
    case 'search':
      return [circle(P(-0.2, -0.2), 0.62 * h), line(P(0.28, 0.28), P(0.95, 0.95))];
    case 'edit':
      return [polygon([P(-0.95, 0.95), P(-0.95, 0.4), P(0.45, -1), P(1, -0.45), P(-0.4, 0.95)])];
    case 'share':
      return [line(P(-0.8, 0.8), P(0.85, -0.85)), polyline([P(-0.1, -0.85), P(0.85, -0.85), P(0.85, 0.1)])];
    case 'sync': {
      const r = 0.85;
      const head = (a: number, sign: number): Element => {
        const t = (a * Math.PI) / 180;
        const tip: [number, number] = [r * Math.cos(t), r * Math.sin(t)];
        // Tangent (clockwise) and inward normal.
        const tx = -Math.sin(t) * sign;
        const ty = Math.cos(t) * sign;
        const k = 0.5;
        return polyline([
          P(tip[0] - tx * k - Math.cos(t) * k * 0.6, tip[1] - ty * k - Math.sin(t) * k * 0.6),
          P(tip[0], tip[1]),
          P(tip[0] - tx * k + Math.cos(t) * k * 0.6, tip[1] - ty * k + Math.sin(t) * k * 0.6),
        ]);
      };
      return [arc(P(0, 0), r * h, 200, 340), head(340, 1), arc(P(0, 0), r * h, 20, 160), head(160, 1)];
    }
    case 'up':
      return arrow(0);
    case 'right':
      return arrow(1);
    case 'down':
      return arrow(2);
    case 'left':
      return arrow(3);
    case 'off': {
      const a = grid.padding + grid.stroke / 2;
      const b = grid.viewBox - a;
      return [line([a, a], [b, b])];
    }
  }
}
