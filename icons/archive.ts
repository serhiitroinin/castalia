import { defineIcon, line, part, polygon, polyline, type Ctx, type Element } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * The archive box (UI units, centrelines). The lid spans the full 20 width and is 4 tall (reach 2);
 * the body hangs from it 2.5 in on each side, down to the floor, with the container reach 4.5 at its
 * feet. 16 (stroke 2.25): the lid grows to 4.5 so a stroke of space stays inside it. Shared with
 * archive-arrow-up.
 */
export const ARCHIVE = { l: 2.75, r: 21.25, t: 2.75, lid: 4, inset: 2.5, b: 21 } as const;

/** Bottom edge of the lid (centreline) for this size. */
export const lidBottom = ({ stroke, s }: Pick<Ctx, 'stroke' | 's'>): number =>
  ARCHIVE.t + (stroke / s(1) > 2 ? 4.5 : ARCHIVE.lid);

/** The lid: a short squircle bar across the top. */
export function archiveLid(ctx: Ctx, options: { fill?: boolean } = {}): Element {
  const { p, s } = ctx;
  const { l, r, t } = ARCHIVE;
  const y = lidBottom(ctx);
  return polygon([[...p(l, t), s(2)], [...p(r, t), s(2)], [...p(r, y), s(2)], [...p(l, y), s(2)]], options);
}

/**
 * The body: two walls and the floor, open at the top where they meet the lid. Solid: closed and
 * filled, its top a stroke of ink below the lid so lid and box stay two shapes.
 */
export function archiveBody(ctx: Ctx, options: { fill?: boolean } = {}): Element {
  const { p, s, stroke } = ctx;
  const { l, r, inset, b } = ARCHIVE;
  const y = lidBottom(ctx);
  const feet = [[...p(l + inset, b), s(4.5)], [...p(r - inset, b), s(4.5)]] as const;
  if (options.fill) {
    const top = y + (2 * stroke) / s(1);
    return polygon([[...p(l + inset, top), s(1.2)], [...p(r - inset, top), s(1.2)], feet[1], feet[0]], options);
  }
  return polyline([p(l + inset, y), ...feet, p(r - inset, y)]);
}

/** The handle slot: a short bar high on the front of the body (solid: centred on the filled box). */
const SLOT = { y: 12, half: 2 } as const;
const slotY = (ctx: Ctx): number =>
  ctx.solid ? (lidBottom(ctx) + (2 * ctx.stroke) / ctx.s(1) + ARCHIVE.b) / 2 : SLOT.y;

/**
 * Archive: a storage box under a full-width lid, a handle slot on its front. Solid: lid and box filled
 * as two shapes, the slot cut out.
 */
export default defineIcon({
  id: 'archive',
  tier: 'standard',
  tags: ['box', 'storage', 'backup', 'records', 'archived', 'store'],
  category: 'files',
  solid: true,
  parts: (ctx) => {
    const { p, solid } = ctx;
    return {
      lid: part([archiveLid(ctx, { fill: true })]),
      body: part([
        archiveBody(ctx, { fill: solid }),
        line(p(12 - SLOT.half, slotY(ctx)), p(12 + SLOT.half, slotY(ctx)), { knock: true }),
      ]),
    };
  },
  motion: { recipes: [nudge('lid', [0, -1], 'hover', 'open')] },
});
