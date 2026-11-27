import { defineIcon, part, path, transformPath, type Ctx, type Element, type Vec } from '@castalia/dsl';

/**
 * The webhook knot (UI units, centrelines): three nodes on a circle of radius `R` about `c` (top, lower right,
 * lower left). Each arm leaves a node's centre, runs straight toward the next node clockwise, bends into a loop
 * of radius `rho` around it at `entry` degrees (0° = east, clockwise), and wraps it clockwise until it stops
 * `clear` degrees short of the spoke that leaves that node. The bend is a short fillet (`fillet` along each side)
 * with squircle handles, so line and loop run as one stroke. One arm is authored; the others are it turned 120°
 * and 240° about `c`, so the knot is exactly three-fold.
 */
export const HOOK = { c: [12, 13.25] as Vec, R: 6.5, rho: 4, entry: 165, clear: 62, fillet: 1.5 } as const;

const rad = (deg: number): number => (deg * Math.PI) / 180;
const at = (o: Vec, r: number, deg: number): Vec => [o[0] + r * Math.cos(rad(deg)), o[1] + r * Math.sin(rad(deg))];
const f = (v: number): string => String(Math.round(v * 1000) / 1000);

/** Node `i` (0 top, 1 lower right, 2 lower left). */
export const hookNode = (i: number): Vec => at(HOOK.c, HOOK.R, -90 + 120 * i);

/** One arm, UI units: from the lower-left node, looping the top node. */
export function hookArmD(): string {
  const { rho, entry, clear, fillet } = HOOK;
  const [A, B, N1] = [hookNode(2), hookNode(0), hookNode(1)];
  const K = at(B, rho, entry);
  const L = Math.hypot(K[0] - A[0], K[1] - A[1]);
  const dL: Vec = [(K[0] - A[0]) / L, (K[1] - A[1]) / L];
  const P1: Vec = [K[0] - dL[0] * fillet, K[1] - dL[1] * fillet];
  const phi = (fillet / rho) * (180 / Math.PI);
  const P2 = at(B, rho, entry + phi);
  const t: Vec = [-Math.sin(rad(entry + phi)), Math.cos(rad(entry + phi))];
  const c1: Vec = [P1[0] + dL[0] * fillet * 0.8, P1[1] + dL[1] * fillet * 0.8];
  const c2: Vec = [P2[0] - t[0] * fillet * 0.8, P2[1] - t[1] * fillet * 0.8];
  // The spoke leaving B runs to the next node's entry point; the loop stops `clear` short of it.
  const K1 = at(N1, rho, entry + 120);
  const spoke = (Math.atan2(K1[1] - B[1], K1[0] - B[0]) * 180) / Math.PI;
  let end = spoke - clear;
  while (end <= entry + phi) end += 360;
  const E = at(B, rho, end);
  const large = end - (entry + phi) > 180 ? 1 : 0;
  return `M${f(A[0])} ${f(A[1])}L${f(P1[0])} ${f(P1[1])}C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(P2[0])} ${f(P2[1])}A${rho} ${rho} 0 ${large} 1 ${f(E[0])} ${f(E[1])}`;
}

/** The three arms, as stroke paths. Shared by webhook-off. */
export function hookArms({ s }: Pick<Ctx, 's'>): Element[] {
  const d = hookArmD();
  return [0, 120, 240].map((deg) => path(transformPath(d, { scale: s(1), rotate: deg, about: HOOK.c })));
}

/** Webhook: three nodes, each arm leaving one and looping the next, a closed cycle of callbacks. No solid. */
export default defineIcon({
  id: 'webhook',
  tier: 'standard',
  tags: ['callback', 'integration', 'event', 'trigger', 'automation', 'api'],
  category: 'dev',
  parts: (ctx) => ({ knot: part(hookArms(ctx), { origin: ctx.p(...HOOK.c) }) }),
});
