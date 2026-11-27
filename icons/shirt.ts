import { defineIcon, line, part, polygon, type Vec } from '@castalia/dsl';

/**
 * The tee (UI units, centrelines), left half; the right mirrors it about x 12. Neck, shoulder out to the sleeve's
 * end, sleeve cuff, armpit, hem. The neck dips to a rounded scoop at 12.
 */
const NECK: Vec = [9, 3.25];
const SCOOP: Vec = [12, 6.5];
const SLEEVE: Vec = [2.75, 7.75];
const CUFF: Vec = [5, 12];
const PIT: Vec = [6.75, 10.75];
const HEM = 20.75;

/** Where the shoulder line crosses x `x`: the sleeve seam's top. */
const shoulderY = (x: number): number => NECK[1] + ((x - NECK[0]) / (SLEEVE[0] - NECK[0])) * (SLEEVE[1] - NECK[1]);

/**
 * Shirt: a T-shirt flat. Scooped neck, short sleeves angled out, straight body to the hem; from 20px the sleeve
 * seams. Solid: the tee filled, the seams cut out.
 */
export default defineIcon({
  id: 'shirt',
  tier: 'rich',
  solid: true,
  tags: ['t-shirt', 'tee', 'clothing', 'apparel', 'fashion', 'wear'],
  category: 'commerce',
  parts: (ctx) => {
    const { p, s, solid } = ctx;
    const m = ([x, y]: Vec): Vec => [24 - x, y];
    const v = (q: Vec, reach = 0) => [...p(...q), s(reach)] as [number, number, number];
    const seam = (x: number) =>
      line(p(x, shoulderY(PIT[0])), p(x, PIT[1]), { min: 20, ...(solid ? { knock: true } : {}) });
    return {
      shirt: part(
        [
          polygon(
            [
              v(NECK, 1.2),
              v(SLEEVE, 1.2),
              v(CUFF, 1.2),
              v(PIT, 1.2),
              v([PIT[0], HEM], 1.5),
              v([24 - PIT[0], HEM], 1.5),
              v(m(PIT), 1.2),
              v(m(CUFF), 1.2),
              v(m(SLEEVE), 1.2),
              v(m(NECK), 1.2),
              v(SCOOP, 2),
            ],
            solid ? { fill: true } : {},
          ),
          seam(PIT[0]),
          seam(24 - PIT[0]),
        ],
        { origin: p(12, 12) },
      ),
    };
  },
});
