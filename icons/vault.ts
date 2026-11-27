import { circle, defineIcon, part, path, transformPath, type Ctx } from '@castalia/dsl';
import { turn } from './_motion.ts';

/** True at 16px (stroke 2.25 in 24-unit space). */
const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/** The round door's centre and radius (UI units): a big disc pushed right to leave room for its hinges. */
const C = [13, 12] as const;
const R = 8.25;

/**
 * Vault: a bank vault's big round door (r 8.25) hung on two hinge blocks at its left edge, with a spoked
 * locking wheel in the middle: a hub ring and three spokes ending short of the rim. At 16 the hub goes and the
 * spokes meet in the centre, so the gaps hold. No solid. Motion: the wheel turns on hover.
 */
export default defineIcon({
  id: 'vault',
  tier: 'standard',
  tags: ['bank', 'strongroom', 'secure', 'storage', 'deposit', 'treasury'],
  category: 'security',
  parts: (ctx: Ctx) => {
    const { p, s } = ctx;
    const big = is16(ctx);
    const [cx, cy] = C;
    const hub = big ? 2.5 : 1.75;
    const out = big ? 4.75 : 4.5;
    const spokes = [45, 135, 225, 315]
      .map((deg) => {
        const [c, sn] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
        return `M${cx + c * hub} ${cy + sn * hub}L${cx + c * out} ${cy + sn * out}`;
      })
      .join('');
    // Bolts: four round-capped points round the rim, between the spokes (one path), from 24 only.
    const bolts = ([[0, -6.25], [6.25, 0], [0, 6.25], [-6.25, 0]] as const).map(([dx, dy]) => `M${cx + dx} ${cy + dy}h0`).join('');
    // Hinge blocks: short bars from the frame edge at x 2.5 into the door's rim, a third of the way up and down.
    const hy = big ? 4.25 : 4.5;
    const hingeEnd = (dy: number) => cx - Math.sqrt(R * R - dy * dy);
    const hinges = `M2.5 ${cy - hy}H${hingeEnd(hy)}M2.5 ${cy + hy}H${hingeEnd(hy)}`;
    return {
      door: part([circle(p(cx, cy), s(R)), path(transformPath(hinges, { scale: s(1) })), path(transformPath(bolts, { scale: s(1) }), { min: 24 })], { origin: p(cx, cy) }),
      wheel: part(
        [circle(p(cx, cy), s(hub)), path(transformPath(spokes, { scale: s(1) }))],
        { origin: p(cx, cy) },
      ),
    };
  },
  motion: { recipes: [turn('wheel', 90, 'hover', 'spin')] },
});
