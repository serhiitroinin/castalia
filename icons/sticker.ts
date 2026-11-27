import { arc, defineIcon, part, polygon } from '@castalia/dsl';

/** Distance (UI units) from the centre to the fold, along the bottom-right diagonal. */
const FOLD = 5;
/** The flap's depth past the fold, as a share of the cut cap's depth: a touch over a flat mirror so it reads as a triangle. */
const LIFT = 1.2;
/** Squircle reach at the flap's tip (the small-joint end of the ladder). */
const TIP_REACH = 2;

/**
 * Sticker: a round sticker (circle's ring, ink on the circle keyline) with its bottom-right edge peeled up. The
 * ring is cut by a chord across the 45° diagonal, FOLD from the centre; the lifted part is a soft triangle folded
 * back over the face, its tip on the diagonal LIFT × the cut cap's depth in from the fold (about the cap mirrored flat).
 * A round body and a flap that points at the centre keep it apart from file's and sticky-note's square dog-ear.
 * No solid.
 */
export default defineIcon({
  id: 'sticker',
  tier: 'standard',
  tags: ['decal', 'label', 'peel', 'adhesive', 'emoji', 'reaction'],
  category: 'communication',
  parts: ({ p, s, hw }) => {
    const [cx, cy] = p(12, 12);
    const R = s(10) - hw;
    const fold = s(FOLD);
    const half = (Math.acos(fold / R) * 180) / Math.PI;
    const at = (deg: number, r: number): [number, number] => [
      cx + r * Math.cos((deg * Math.PI) / 180),
      cy + r * Math.sin((deg * Math.PI) / 180),
    ];
    const a = at(45 - half, R);
    const b = at(45 + half, R);
    const tip = at(45, fold - LIFT * (R - fold));
    return {
      body: part([arc(p(12, 12), R, 45 + half, 45 - half + 360)]),
      flap: part([polygon([a, [...tip, s(TIP_REACH)], b])]),
    };
  },
});
