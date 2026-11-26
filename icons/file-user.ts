import { circle, defineIcon, path, type Ctx, type Element } from '@castalia/dsl';
import { FILE, fitOnSheet, markedFile, sheetGap, strokeK } from './file-check.ts';

/** Units per pixel at this size (1 at 24, 1.2 at 20, 1.5 at 16). */
const unit = (ctx: Ctx): number => strokeK(ctx) / 1.5;
/**
 * `n` (a half width about x 12, or a coordinate) moved onto the pixel grid's `k/2 + 0.25` px stops: down,
 * or to the nearest with `near`.
 */
const onGrid = (ctx: Ctx, n: number, near = false): number => {
  const u = unit(ctx);
  const i = (n / u - 0.25) / 0.5;
  return u * ((near ? Math.round(i) : Math.floor(i)) * 0.5 + 0.25);
};

/**
 * user's person (head r 4.25, open shoulders 14 wide and 6 tall, a stroke of ink between them) scaled by
 * `g` about its feet, which stand on the page's floor at x 12: the bust sits in the page as a portrait
 * sits in its frame (as file-image's ridge lands on the page's sides). The head-to-shoulder gap stays a
 * stroke at every scale. 16: user's squarer shoulder handles. With `snap`, the head's radius, its top and
 * the shoulders' half width are set on the pixel grid, so the snapped head stays round: the head a step
 * down from the fitted size, or with `up` a step up.
 */
function bust(ctx: Ctx, g: number, snap = false, up = false, rise = 6): { head: Element; body: Element } {
  const { p, s } = ctx;
  const k = strokeK(ctx);
  const feet = FILE.b;
  const crown = feet - rise * g;
  const hr = snap ? onGrid(ctx, 4.25 * g) + (up ? unit(ctx) / 2 : 0) : 4.25 * g;
  const w = snap ? onGrid(ctx, 7 * g, true) : 7 * g;
  const top = snap ? onGrid(ctx, crown - 2 * k - 2 * hr) : crown - 2 * k - 2 * hr;
  const hc = top + hr;
  const [h1, h2] = k > 2 ? [3.9, 2.8] : [3.45, 3.1];
  const P = (x: number, y: number) => p(x, y).map((n) => +n.toFixed(4)).join(' ');
  const d = `M${P(12 - w, feet)}C${P(12 - w, feet - h1 * g)} ${P(12 - w + h2 * g, crown)} ${P(12, crown)}S${P(12 + w, feet - h1 * g)} ${P(12 + w, feet)}`;
  return { head: circle(p(12, hc), s(hr)), body: path(d) };
}

/**
 * The bust's scale: as large as keeps the head a stroke clear of the fold and the shoulders a stroke clear
 * of the page's sides.
 */
function bustScale(ctx: Ctx): number {
  const k = strokeK(ctx);
  const wide = ((FILE.r - FILE.l) / 2 - 2 * k - 0.25) / 7;
  return fitOnSheet(ctx, (g) => [bust(ctx, g).head], wide, 0.3);
}

/**
 * File-user: a personal document (profile, CV, ID). The sheet with user's person as its content, the
 * shoulders standing on the page's floor like a portrait in its frame, as large as the fold and the sides
 * allow. Not a corner badge: a person in the corner reads as "shared". No solid.
 */
export default defineIcon({
  id: 'file-user',
  tier: 'standard',
  tags: ['document', 'profile', 'resume', 'cv', 'personal', 'person'],
  category: 'files',
  parts: (ctx) => {
    const g = bustScale(ctx);
    // 24: the step down (r 2.25) would put the head's right extreme on the fold's x, and the snapper would
    // push it off into an oval. Take the step up (r 2.75) with the shoulders' crown lowered (to 5 / 6 of
    // their rise) until the head keeps about a stroke clear of the fold.
    let pick = bust(ctx, g, true);
    for (let rise = 6; rise >= 5 && strokeK(ctx) < 1.6; rise -= 0.25) {
      const big = bust(ctx, g, true, true, rise);
      if (sheetGap(ctx, [big.head]) >= strokeK(ctx) - 0.1) {
        pick = big;
        break;
      }
    }
    const { head, body } = pick;
    return markedFile(ctx, [head, body], [12, 16]);
  },
});
