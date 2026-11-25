import { defineIcon, dot, line, part, smoothClosed, type Vec } from '@castalia/dsl';
import { drawOn } from './_motion.ts';

/**
 * The warning sign as a soft trigon, r = 1 + 0.1·cos 3θ, scaled to 19 wide with its base at 20.5:
 * one continuous curve, not a triangle with rounded corners. Stem 4.5 and a dot, centred on the
 * trigon's centroid (+0.4). Solid: filled with the mark cut out.
 */
const N = 180;
const raw: Vec[] = Array.from({ length: N }, (_, i) => {
  const t = (2 * Math.PI * i) / N;
  const r = 1 + 0.1 * Math.cos(3 * t);
  return [r * Math.sin(t), -r * Math.cos(t)];
});
const xs = raw.map((q) => q[0]);
const ys = raw.map((q) => q[1]);
const k = 19 / (Math.max(...xs) - Math.min(...xs));
const yMax = Math.max(...ys);
const trigon: Vec[] = raw.map(([x, y]) => [12 + x * k, 20.5 - (yMax - y) * k]);
const cy = trigon.reduce((a, q) => a + q[1], 0) / N + 0.4;
const r2 = (n: number): number => Math.round(n * 100) / 100;

export default defineIcon({
  id: 'triangle-alert',
  tier: 'lean',
  tags: ['warning', 'alert', 'caution', 'danger', 'error'],
  category: 'status',
  solid: true,
  parts: ({ p }) => ({
    triangle: smoothClosed(
      trigon.filter((_, i) => i % 5 === 0).map(([x, y]) => p(x, y)),
      { fill: true, overshoot: true },
    ),
    mark: part([line(p(12, r2(cy - 5)), p(12, r2(cy - 0.5)), { knock: true }), dot(p(12, r2(cy + 2.55)), undefined, { knock: true })]),
  }),
  motion: { recipes: [drawOn(['triangle', 'mark'])] },
});
