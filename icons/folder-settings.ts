import { defineIcon, dot, polarPoints, smoothClosed, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { badgedFolder, is16 } from './folder-check.ts';

/** gear.ts's six soft teeth (it exports none; copied): r(θ) = base + depth·tanh(k·cos 6θ) / tanh k. */
const teeth =
  (base: number, depth: number, k: number) =>
  (theta: number): number =>
    base + (depth * Math.tanh(k * Math.cos(6 * (theta - Math.PI / 2)))) / Math.tanh(k);

/** Badge gear centre (UI units): a little up-left of the rulebook badge so the tips stay in the live area. */
export const GEAR_C: Vec = [17, 17];

/**
 * gear.ts's wheel shrunk to a corner badge: six teeth, tips r 4.85, roots r 3.35, flatter-topped (k 4) than
 * the full gear's so they still read as teeth at badge size. No axle ring: a hub would sit under a stroke
 * from the roots, so the toothed ring's counter is the hole, with a hub dot from 24px.
 */
export function badgeGear(ctx: Ctx, c: Vec = GEAR_C): Element[] {
  const { p, s } = ctx;
  const r = is16(ctx) ? teeth(4.05, 0.7, 4) : teeth(4.1, 0.75, 4);
  return [smoothClosed(polarPoints(p(...c), (t) => s(r(t)), 96)), dot(p(...c), s(0.9), { min: 24 })];
}

/**
 * Folder-settings: folder-check's folder with gear.ts's wheel as the corner badge, bottom right, the folder
 * cut back around it with the badge gap. No solid.
 */
export default defineIcon({
  id: 'folder-settings',
  tier: 'standard',
  tags: ['directory', 'gear', 'cog', 'configure', 'preferences', 'options'],
  category: 'files',
  parts: (ctx) => badgedFolder(ctx, badgeGear(ctx), GEAR_C),
});
