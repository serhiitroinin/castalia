import { arc, defineIcon, part, path, polygon, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { clearOf } from './camera.ts';

/**
 * A drama mask in its own frame (UI units, y down, centred on the face): a flat brow `w` either side, cheeks
 * running straight down to `cheek` and a round chin at `chin`, soft at every corner. `mood` +1 smiles (comedy),
 * −1 frowns (tragedy); the eyes are short arcs that follow the mouth.
 */
export interface Mask {
  readonly c: Vec;
  readonly deg: number;
  readonly w: number;
  readonly brow: number;
  readonly cheek: number;
  readonly chin: number;
  readonly mood: 1 | -1;
}

/** Comedy in front, low left; tragedy behind it, high right; each leaning outward. */
export const MASKS: { front: Mask; back: Mask } = {
  front: { c: [8.25, 14], deg: -10, w: 5, brow: -4.75, cheek: 1.5, chin: 7, mood: 1 },
  back: { c: [16, 8.75], deg: 14, w: 4.75, brow: -5.25, cheek: 1, chin: 6.25, mood: -1 },
};

const rot = (m: Mask, [x, y]: Vec): Vec => {
  const a = (m.deg * Math.PI) / 180;
  return [m.c[0] + x * Math.cos(a) - y * Math.sin(a), m.c[1] + x * Math.sin(a) + y * Math.cos(a)];
};

/** The mask's outline. */
export function maskOutline({ p, s }: Ctx, m: Mask): Element {
  const q = (x: number, y: number, r: number): [number, number, number] => [...p(...rot(m, [x, y])), s(r)];
  return polygon([q(-m.w, m.brow, 2), q(m.w, m.brow, 2), q(m.w, m.cheek, 4.5), q(0, m.chin, 5), q(-m.w, m.cheek, 4.5)]);
}

/** The face: a mouth (a smile or a frown) at all sizes, eyes from 20. */
export function maskFace({ p, s }: Ctx, m: Mask): Element[] {
  const at = (x: number, y: number) => p(...rot(m, [x, y]));
  const smile = m.mood === 1;
  const mouthR = smile ? 2.5 : 2.75;
  // Smile: the lower half of a circle above the mouth line; frown: the upper half of one below it.
  const mouth = smile ? arc(at(0, 0), s(mouthR), 25 + m.deg, 155 + m.deg) : arc(at(0, 4.5), s(mouthR), 205 + m.deg, 335 + m.deg);
  // Both eyes as one path: short arcs of radius `er`, arched up over a smile, drooping (upside down) over a frown.
  const er = 1.25;
  const eye = (side: -1 | 1): string => {
    const [cx, cy, a0, a1] = smile ? [side * 2.5, -1.75, 200, 340] : [side * 2.5, -3.5, 160, 20];
    const pt = (deg: number) => at(cx + er * Math.cos((deg * Math.PI) / 180), cy + er * Math.sin((deg * Math.PI) / 180));
    const f = (v: readonly number[]) => v.map((n) => +n.toFixed(4)).join(' ');
    const r = +s(er).toFixed(4);
    return `M${f(pt(a0))}A${r} ${r} 0 0 ${smile ? 1 : 0} ${f(pt(a1))}`;
  };
  const eyes = path(`${eye(-1)}${eye(1)}`, { min: 20 });
  return [mouth, eyes];
}

/**
 * Theater: the two drama masks, comedy in front (low left, smiling) and tragedy behind it (high right, frowning),
 * leaning apart. The back mask is cut back the badge gap round the front one (camera's `clearOf`). At 16 the masks
 * keep only their mouths; the eyes come in from 20. No solid.
 */
export default defineIcon({
  id: 'theater',
  tier: 'standard',
  tags: ['theatre', 'drama', 'masks', 'comedy', 'tragedy', 'performance'],
  category: 'maps',
  parts: (ctx) => {
    const { p } = ctx;
    const { front, back } = MASKS;
    const frontOutline = maskOutline(ctx, front);
    return {
      back: part(clearOf(ctx, [maskOutline(ctx, back), ...maskFace(ctx, back)], [frontOutline]), { origin: p(...back.c) }),
      front: part([frontOutline, ...maskFace(ctx, front)], { origin: p(...front.c) }),
    };
  },
});
