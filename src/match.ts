export const SERIES_LENGTH = 5;
export type Player = 1 | 2;
type Attempt = number | null;

export function seriesMedian(attempts: readonly Attempt[]): number | null {
  if (attempts.length !== SERIES_LENGTH || attempts.some((ms) => ms === null)) return null;
  const times = attempts.filter((ms): ms is number => ms !== null);
  return times.sort((a, b) => a - b)[2];
}

const other = (player: Player): Player => player === 1 ? 2 : 1;

export function createMatch() {
  const attempts: Record<Player, Attempt[]> = { 1: [], 2: [] };
  let first: Player = 1;
  let next: Player = first;
  function summary() {
    if (attempts[1].length !== SERIES_LENGTH || attempts[2].length !== SERIES_LENGTH) return null;
    const one = seriesMedian(attempts[1]);
    const two = seriesMedian(attempts[2]);
    // Unscored series never beats a clean one; equal rounded medians are a draw.
    const winner: Player | null = one === two ? null : two === null || (one !== null && one < two) ? 1 : 2;
    return { one, two, winner, noScore: one === null && two === null };
  }
  return {
    summary,
    turn: () => ({ player: next, attempt: attempts[next].length + 1 }),
    add: (value: Attempt) => {
      if (attempts[next].length === SERIES_LENGTH) return;
      attempts[next].push(value);
      next = other(next);
    },
    reset: (swap: boolean) => {
      if (swap) first = other(first);
      next = first;
      attempts[1].length = attempts[2].length = 0;
    },
  };
}
