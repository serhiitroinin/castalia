import { defineIcon, line, part, path, polygon, polyline, transformPath, type Ctx, type Element } from '@castalia/dsl';

type P = readonly [number, number];

/**
 * The handshake (UI units, centrelines), wide rather than tall: two forearms come in from the lower corners on a
 * 30° diagonal, each out of a cuff (a band across the arm, `CUFF` long and a rounded band a little over a stroke of air
 * thick at every size), and
 * meet in the middle. The left hand is on top: its back runs over the knuckles and its fingers wrap down over the
 * right hand on the diagonal, a stroke of air apart, each tip stepping further down and back (index, middle from
 * 24, little). The right hand's edges run in under them: the upper edge tucks under the index finger, the lower
 * edge ends at the middle fingertip.
 */
const U: P = [Math.cos(Math.PI / 6), -Math.sin(Math.PI / 6)];
const N: P = [-U[1], U[0]];
/** The left arm's axis at its cuff; the right arm mirrors it about x = 12. */
const AXIS: P = [5.35, 13.5];
/** Half the forearm's width (wider at 16 to keep a stroke of air inside). */
const ARM = { ui: 2, small: 2.3 } as const;
const CUFF = { half: 3 } as const;
const at = (s: number, w: number, mirror = false): P => {
  const x = AXIS[0] + s * U[0] + w * N[0];
  return [mirror ? 24 - x : x, AXIS[1] + s * U[1] + w * N[1]];
};

/** Back of the left hand: forearm, over the knuckles, down the index finger to its tip. */
const BACK = 'L9.5 8.8Q10.5 8.1 12.2 7.6Q13 7.4 13.6 8';
/** The index fingertip: past where the right hand's upper edge tucks under it (`TUCK`), at 16 the two meet. */
const TIP: P = [17, 11.4];
const TUCK: P = [15.1, 9.5];
const TIP16: P = [15.6, 10];
const MIDDLE: readonly [P, P] = [[11.2, 10.1], [14.6, 13.5]];
const LITTLE: readonly [P, P] = [[9.92, 13.17], [12, 15.25]];

export default defineIcon({
  id: 'handshake',
  tier: 'standard',
  tags: ['deal', 'agreement', 'partnership', 'cooperation', 'contract', 'greeting'],
  category: 'commerce',
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const k = stroke / s(1);
    const small = k > 2;
    // the band's half-thickness: a stroke of air inside it
    const band = k + (small ? 0.35 : 0.25);
    const q = (v: P) => p(v[0], v[1]);
    const cuff = (m: boolean): Element =>
      polygon(
            [at(band, -CUFF.half, m), at(band, CUFF.half, m), at(-band, CUFF.half, m), at(-band, -CUFF.half, m)].map(
              (v) => [...q(v), s(1.2)] as const,
            ),
          );
    const wrist = band;
    const arm = small ? ARM.small : ARM.ui;
    return {
      hands: part(
        [
          path(transformPath(`M${at(wrist, -arm).map((v) => v.toFixed(3)).join(' ')}${BACK}L${(small ? TIP16 : TIP).join(' ')}`, { scale: s(1) })),
          line(q(MIDDLE[0]), q(MIDDLE[1]), { min: 24 }),
          polyline([q(at(wrist, arm)), [...q(LITTLE[0]), s(1.2)], q(LITTLE[1])]),
          line(q(at(wrist, -arm, true)), q(small ? TIP16 : TUCK)),
          line(q(at(wrist, arm, true)), q(small ? LITTLE[1] : MIDDLE[1])),
        ],
        { origin: p(12, 12) },
      ),
      cuffs: part([cuff(false), cuff(true)], { origin: p(12, 12) }),
    };
  },
});
