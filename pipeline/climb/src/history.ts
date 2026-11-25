import { join } from 'node:path';
import { readJsonIf, roundDir, rounds } from './runs.js';
import type { RoundScore, Status } from './score.js';

export interface Trajectory {
  readonly icon: string;
  /** One entry per scored round, oldest first. */
  readonly rounds: readonly { round: number; status: Status; first: number; answered: number }[];
}

/** Per-icon status across every scored round of a batch. */
export function trajectories(batch: string): Trajectory[] {
  const by = new Map<string, Trajectory['rounds'][number][]>();
  for (const n of rounds(batch)) {
    const rs = readJsonIf<RoundScore>(join(roundDir(batch, n), 'score.json'));
    for (const i of rs?.icons ?? []) {
      const list = by.get(i.icon) ?? [];
      list.push({ round: n, status: i.status, first: i.first, answered: i.answered });
      by.set(i.icon, list);
    }
  }
  return [...by].map(([icon, rs]) => ({ icon, rounds: rs }));
}

export function formatTrajectories(ts: readonly Trajectory[]): string {
  if (!ts.length) return 'no scored rounds yet';
  const cell = (r: Trajectory['rounds'][number]): string => (r.status === 'l1-fail' || r.status === 'pending' ? `r${r.round} ${r.status}` : `r${r.round} ${r.status} ${r.first}/${r.answered}`);
  const w = Math.max(...ts.map((t) => t.icon.length));
  return ts.map((t) => `${t.icon.padEnd(w)}  ${t.rounds.map(cell).join('  →  ')}`).join('\n');
}
