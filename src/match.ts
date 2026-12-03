export const SERIES_LENGTH = 5;
export const VERSUS_FOUL_MS = 5000;
export const VERSUS_LENGTH = 3;
export type Player = 1 | 2;
type Attempt = number | null;

export function seriesMedian(attempts: readonly Attempt[]): number | null {
  if (attempts.length !== SERIES_LENGTH || attempts.some((ms) => ms === null)) return null;
  const times = attempts.filter((ms): ms is number => ms !== null);
  return median(times);
}

function median(times: readonly number[]) {
  return times.slice().sort((a, b) => a - b)[Math.floor(times.length / 2)];
}

const other = (player: Player): Player => player === 1 ? 2 : 1;

export function createMatch() {
  const attempts: Record<Player, number[]> = { 1: [], 2: [] };
  let first: Player = 1;
  let next: Player = first;
  function summary() {
    if (attempts[1].length !== VERSUS_LENGTH || attempts[2].length !== VERSUS_LENGTH) return null;
    const one = median(attempts[1]);
    const two = median(attempts[2]);
    // Equal displayed medians are a draw.
    const winner: Player | null = one === two ? null : one < two ? 1 : 2;
    return { one, two, winner };
  }
  return {
    summary,
    turn: () => ({ player: next, attempt: attempts[next].length + 1 }),
    add: (value: Attempt) => {
      if (attempts[next].length === VERSUS_LENGTH) return;
      attempts[next].push(value ?? VERSUS_FOUL_MS);
      next = other(next);
    },
    reset: (swap: boolean) => {
      if (swap) first = other(first);
      next = first;
      attempts[1].length = attempts[2].length = 0;
    },
  };
}
