import { circle, defineIcon, line, part, polyline, type Vec } from '@castalia/dsl';
import { CAPSULE } from './mic.ts';

/**
 * Drawn upright about (12, 12), then turned 45° clockwise so the head sits top right, as a singer holds it.
 * Head: a ball r 5.5. Handle: an open taper that leaves the ball at the mic capsule's width minus one
 * (5.5), narrows to 3.5 and closes in a soft squircle butt (reach 1.2) at y 20.5.
 */
const HEAD = { c: [12, 6.5] as Vec, r: 5.5 } as const;
const HANDLE = { top: CAPSULE.w - 1, bottom: 3.5, end: 20.5, reach: 1.2 } as const;
const TURN = Math.PI / 4;

/** After the turn the head-heavy mic is shifted down-left so its ink centres on the canvas. */
const SHIFT = 1.25;

const rot = ([x, y]: Vec): Vec => {
  const dx = x - 12;
  const dy = y - 12;
  return [12 - SHIFT + dx * Math.cos(TURN) - dy * Math.sin(TURN), 12 + SHIFT + dx * Math.sin(TURN) + dy * Math.cos(TURN)];
};

/**
 * Mic-vocal: a handheld stage mic, ball head and tapered handle, at 45°. The handle is a body (two sides
 * and a butt), not a single stroke, so it never reads as the search lens. A grille band across the ball
 * from 20px. No solid.
 */
export default defineIcon({
  id: 'mic-vocal',
  tier: 'standard',
  tags: ['microphone', 'singing', 'karaoke', 'vocals', 'stage', 'music'],
  category: 'media',
  parts: ({ p, s }) => {
    const { c, r } = HEAD;
    const ht = HANDLE.top / 2;
    const hb = HANDLE.bottom / 2;
    const yTop = c[1] + Math.sqrt(r * r - ht * ht);
    const hc = rot(c);
    // Grille band: a chord 1 below the ball's centre (toward the handle), from 20px.
    const band = Math.sqrt(r * r - 1);
    return {
      head: part(
        [circle(p(...hc), s(r)), line(p(...rot([c[0] - band, c[1] + 1])), p(...rot([c[0] + band, c[1] + 1])), { min: 20 })],
        { origin: p(...hc) },
      ),
      handle: part([
        polyline([
          p(...rot([12 - ht, yTop])),
          [...p(...rot([12 - hb, HANDLE.end])), s(HANDLE.reach)],
          [...p(...rot([12 + hb, HANDLE.end])), s(HANDLE.reach)],
          p(...rot([12 + ht, yTop])),
        ]),
      ]),
    };
  },
});
