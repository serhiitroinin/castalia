import { defineIcon, line, part, path, transformPath, type Ctx, type Element, type PartInput } from '@castalia/dsl';
import { pulse } from './_motion.ts';
import { clearOf } from './camera.ts';
import { n } from './cloud.ts';

/**
 * The double helix (UI units, centrelines), upright: strands x = 12 ± A·cos(π(y − top)/H) from y `top` to
 * `bottom` (H the span), so they leave the ends straight up and down, swap sides once at the middle, and bow out
 * fully at the ends. Rungs cross each lobe; the inner pair (nearer the crossing) only from 24px.
 */
export const HELIX = { top: 2.5, bottom: 21.5, A: 5.5, rungs: [5.75, 18.25], inner: [8.75, 15.25] } as const;

const H = HELIX.bottom - HELIX.top;
const strandX = (y: number, sign: 1 | -1): number => 12 + sign * HELIX.A * Math.cos((Math.PI * (y - HELIX.top)) / H);
const strandDx = (y: number, sign: 1 | -1): number =>
  -sign * HELIX.A * (Math.PI / H) * Math.sin((Math.PI * (y - HELIX.top)) / H);

/** One strand as cubic Hermite segments, eight: exact enough to read as a sine. */
function strandD(sign: 1 | -1): string {
  const steps = 8;
  const h = H / steps;
  let d = `M${n(strandX(HELIX.top, sign))} ${n(HELIX.top)}`;
  for (let i = 0; i < steps; i++) {
    const y0 = HELIX.top + i * h;
    const y1 = y0 + h;
    const [x0, x1] = [strandX(y0, sign), strandX(y1, sign)];
    const [k0, k1] = [strandDx(y0, sign), strandDx(y1, sign)];
    d += `C${n(x0 + (k0 * h) / 3)} ${n(y0 + h / 3)} ${n(x1 - (k1 * h) / 3)} ${n(y1 - h / 3)} ${n(x1)} ${n(y1)}`;
  }
  return d;
}

/**
 * The helix's elements: the front strand whole, the back strand cut away where it passes under (camera's
 * `clearOf`, outline only), and the rungs between them.
 */
export function helix(ctx: Ctx): { strands: Element[]; rungs: Element[] } {
  const { p, s } = ctx;
  const T = (d: string): string => transformPath(d, { scale: s(1) });
  const front = path(T(strandD(1)));
  const back = path(T(strandD(-1)));
  const rung = (y: number, min?: 24) =>
    line(p(strandX(y, -1), y), p(strandX(y, 1), y), min ? { min } : {});
  const [a, d] = HELIX.rungs;
  const [b, c] = HELIX.inner;
  const rungs = [rung(a), rung(b, 24), rung(c, 24), rung(d)];
  return { strands: [front, ...clearOf(ctx, [back], [front])], rungs };
}

/** Rung part names, top to bottom. */
export const RUNG_PARTS = ['rungs-top', 'rungs-bottom'] as const;

/**
 * DNA: an upright double helix, two strands crossing once at the middle with the back one broken where it
 * passes under the front (over/under, not a flat X), two rungs across each lobe (one below 24px). Motion (loop): the
 * top lobe's rungs pulse, then the bottom's. No solid.
 */
export default defineIcon({
  id: 'dna',
  tier: 'rich',
  tags: ['genetics', 'helix', 'gene', 'biology', 'science', 'genome'],
  category: 'health',
  parts: (ctx) => {
    const { strands, rungs } = helix(ctx);
    const parts: Record<string, PartInput> = { strands: part(strands) };
    RUNG_PARTS.forEach((name, i) => (parts[name] = part(rungs.slice(2 * i, 2 * i + 2))));
    return parts;
  },
  motion: { recipes: [pulse([...RUNG_PARTS])] },
});
