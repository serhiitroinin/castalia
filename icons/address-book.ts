import { circle, defineIcon, line, part, path, roundedRect, type Ctx, type Element } from '@castalia/dsl';

/** Stroke in 24-unit space (2.25 at 16, 1.8 at 20, 1.5 at 24). */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The address book (UI units, centrelines): a portrait cover x 3–18.5, y 2.75–21.25, its bound left corners
 * tight (reach 2, as notebook) and the free right ones the container's 4.5. Index tabs stand off the
 * fore-edge (out to `tabR`) at `tabs` (two at 16). The
 * spine is a line `spine` in from the left, at 24 only: below that it would crowd the person.
 */
export const ADDRESS_BOOK = { l: 3, r: 18.5, t: 2.75, b: 21.25, tabR: 21, tabs: [7.25, 11.75, 16.25], spine: 6 } as const;

function cover({ p, s }: Ctx): Element {
  const { l, r, t, b } = ADDRESS_BOOK;
  return roundedRect(...p(l, t), s(r - l), s(b - t), [s(2), s(4.5), s(4.5), s(2)]);
}

/** Index tabs: short bars standing off the fore-edge. */
function tabs(ctx: Ctx): Element[] {
  const { p } = ctx;
  const { r, tabR } = ADDRESS_BOOK;
  // At 16 two tabs, spaced wider, keep the edge from reading as a comb.
  const ys = strokeK(ctx) > 2 ? [7.75, 13.25] : ADDRESS_BOOK.tabs;
  return ys.map((y) => line(p(r, y), p(tabR, y)));
}

/**
 * user's person on the cover panel (right of the spine where drawn), standing on the cover's floor like a
 * portrait in its frame (as file-user): open shoulders `w` either side of the centre and `rise` tall, the
 * head a stroke of ink above them. Smaller at 16, where the stroke eats the gaps.
 */
function person(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const k = strokeK(ctx);
  const { l, r, b, spine } = ADDRESS_BOOK;
  const cx = ((k < 1.6 ? spine : l) + r) / 2;
  const { hr, w, rise } = k > 2 ? { hr: 2, w: 3.75, rise: 3.75 } : { hr: 2.5, w: 4, rise: 4.25 };
  const feet = b;
  const crown = feet - rise;
  const hc = crown - 2 * k - hr;
  const P = (x: number, y: number): string => p(x, y).map((n) => +n.toFixed(4)).join(' ');
  const d = `M${P(cx - w, feet)}C${P(cx - w, feet - 0.6 * rise)} ${P(cx - 0.55 * w, crown)} ${P(cx, crown)}S${P(cx + w, feet - 0.6 * rise)} ${P(cx + w, feet)}`;
  return [circle(p(cx, hc), s(hr)), path(d)];
}

/**
 * Address-book: a bound book whose fore-edge carries index tabs, with user's person on the cover. The
 * spine shows at 24. No solid.
 */
export default defineIcon({
  id: 'address-book',
  tier: 'standard',
  tags: ['contacts', 'directory', 'phonebook', 'people', 'rolodex', 'addresses'],
  category: 'communication',
  parts: (ctx) => {
    const { p } = ctx;
    const { spine, t, b } = ADDRESS_BOOK;
    const k = strokeK(ctx);
    return {
      book: part([cover(ctx), ...(k < 1.6 ? [line(p(spine, t), p(spine, b))] : []), ...tabs(ctx)]),
      person: part(person(ctx)),
    };
  },
});
