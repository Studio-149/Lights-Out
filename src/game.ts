import { createMatch, seriesMedian, SERIES_LENGTH, VERSUS_FOUL_MS, VERSUS_LENGTH } from "./match.ts";

export type Stage = "ready" | "awaiting-release" | "lighting" | "hold" | "extinguishing" | "reacting" | "result" | "closed";
export type Frame =
  | { kind: "ready"; best: number | null; challenge?: true }
  | { kind: "turn"; player: 1 | 2; attempt: number }
  | { kind: "lamps"; count: number }
  | { kind: "black" }
  | { kind: "result"; text: string; caption: string; record: boolean };
export type Timing = {
  outcome: "reaction" | "jump" | "timeout" | "retry";
  request: number | null;
  ack: number | null;
  press: number | null;
  sinceRequest: number | null;
  sinceAck: number | null;
};
type Ports = {
  now(): number;
  random(): number;
  later(fn: () => void, ms: number): number;
  cancel(id: number): void;
  draw(frame: Frame): Promise<void>;
  report(value: Timing): void;
  exit(): void;
  lightCue?(count: number): void;
  mode?: "quick" | "five" | "versus";
  scores?: { load(): string | null; save(best: string): void };
};
type Work = { frame: Frame; token: number; onStart?: () => void; onAck?: () => void };

export const LIGHT_MS = 1000;
export const TIMEOUT_MS = 5000;
export const HANDOFF_MS = 1200;
const MAX_DRAW_MS = 1000;
const MAX_TIMER_SLIP_MS = 500;

function readBest(p: Ports): number | null {
  try {
    const raw = p.scores?.load();
    if (!raw || !/^[1-9][0-9]{0,3}$/.test(raw)) return null;
    const value = Number(raw);
    return value <= TIMEOUT_MS && value % 10 === 0 ? value : null;
  } catch { return null; }
}

export function createGame(p: Ports) {
  const match = p.mode === "versus" ? createMatch() : null;
  let best = match ? null : readBest(p);
  const challenge = p.mode === "five";
  const attempts: (number | null)[] = [];

  function readyFrame(): Frame {
    if (match) return { kind: "turn", ...match.turn() };
    return challenge ? { kind: "ready", best, challenge: true } : { kind: "ready", best };
  }

  function recordIfBetter(value: number): boolean {
    if (best !== null && value >= best) return false;
    best = value;
    // Never access storage during the stimulus or reaction window.
    try { p.scores?.save(String(value)); } catch { /* Keep the session best. */ }
    return true;
  }
  let stage: Stage = "ready";
  let token = 0;
  let down = false;
  let turnVisible = false;
  let timer: number | undefined;
  let queued: Work | undefined;
  let drawing = false;
  let request: number | null = null;
  let ack: number | null = null;
  let press: number | null = null;

  function showMatchTurn() {
    stage = "ready";
    turnVisible = false;
    draw(readyFrame(), () => { turnVisible = true; });
  }

  function invalidate() {
    token++;
    if (timer !== undefined) p.cancel(timer);
    timer = undefined;
    queued = undefined;
  }

  function finish(outcome: Timing["outcome"], elapsed?: number) {
    invalidate();
    stage = "result";
    p.report({
      outcome, request, ack, press,
      sinceRequest: request === null || press === null ? null : press - request,
      sinceAck: ack === null || press === null ? null : press - ack,
    });
    const valid = outcome === "reaction" && elapsed !== undefined;
    const text = valid ? "~" + elapsed + " ms" : outcome === "jump" ? "JUMP START" : outcome === "timeout" ? "TOO LATE" : "RETRY";
    if (match) {
      if (outcome !== "retry") match.add(valid ? elapsed : null);
      const summary = match.summary();
      if (summary) {
        const { one, two, winner } = summary;
        draw({ kind: "result", text: winner === null ? "DRAW" : "P" + winner + " WINS",
          caption: one + " VS " + two + " MS",
          record: false });
      } else {
        const { player, attempt } = match.turn();
        const penalty = outcome === "jump" || outcome === "timeout" ? (VERSUS_FOUL_MS / 1000) + "S " : "";
        draw({ kind: "result", text, caption: penalty + "P" + player + " " + attempt + "/" + VERSUS_LENGTH + " NEXT", record: false }, () => {
          const owner = token;
          timer = p.later(() => {
            if (owner !== token) return;
            timer = undefined;
            showMatchTurn();
          }, HANDOFF_MS);
        });
      }
      return;
    }
    if (challenge) {
      // Equipment/clock retries are no one's fault; jumps and timeouts are not discarded.
      if (outcome !== "retry") attempts.push(valid ? elapsed : null);
      if (attempts.length === SERIES_LENGTH) {
        const median = seriesMedian(attempts);
        const clean = median !== null;
        const record = median !== null && recordIfBetter(median);
        draw({ kind: "result", text: median === null ? "NO SCORE" : "~" + median + " ms",
          caption: clean ? (record ? "MEDIAN PB! START" : "MEDIAN  START") : attempts.filter((ms) => ms === null).length + " FOUL  START",
          record });
        return;
      }
      const progress = (outcome === "retry" ? "REPEAT " + (attempts.length + 1) : attempts.length + "/5") + "  START";
      draw({ kind: "result", text, caption: progress, record: false });
      return;
    }
    const record = valid && recordIfBetter(elapsed);
    const caption = record ? "PB!  START AGAIN" : valid && best !== null ? "BEST ~" + best + "  START" : "START TO RETRY";
    draw({ kind: "result", text, caption, record });
  }

  function draw(frame: Frame, onAck?: () => void, onStart?: () => void) {
    queued = { frame, token, onStart, onAck };
    void pump();
  }

  async function pump() {
    if (drawing) return;
    drawing = true;
    try {
      while (queued !== undefined) {
        const job = queued;
        queued = undefined;
        if (job.token !== token) continue;
        try {
          if (job.onStart) job.onStart();
          await p.draw(job.frame);
          if (job.token === token && job.onAck) job.onAck();
        } catch {
          if (job.token === token && stage !== "result" && stage !== "ready") finish("retry");
        }
      }
    } finally {
      drawing = false;
      if (stage === "closed") p.exit();
    }
  }

  function wait(ms: number, fn: () => void) {
    const owner = token;
    const began = p.now();
    timer = p.later(() => {
      if (owner !== token) return;
      timer = undefined;
      const elapsed = p.now() - began;
      if (!Number.isFinite(elapsed) || elapsed < ms - 20 || elapsed > ms + MAX_TIMER_SLIP_MS) {
        finish("retry");
        return;
      }
      fn();
    }, ms);
  }

  function lamps(count: number) {
    stage = "lighting";
    draw({ kind: "lamps", count }, () => {
      // Only a current, acknowledged red-lamp frame can trigger audio.
      // Audio does not gate the next lamp or run during the reaction window.
      try { p.lightCue?.(count); } catch { /* Audio is optional. */ }
      if (count < 5) { wait(LIGHT_MS, () => lamps(count + 1)); return; }
      stage = "hold";
      wait(1000 + Math.floor(p.random() * 3001), extinguish);
    });
  }

  function extinguish() {
    stage = "extinguishing";
    draw({ kind: "black" }, () => {
      ack = p.now();
      if (request === null || !Number.isFinite(ack - request) || ack < request || ack - request > MAX_DRAW_MS) {
        finish("retry"); return;
      }
      stage = "reacting";
      wait(TIMEOUT_MS, () => finish("timeout"));
    }, () => { request = p.now(); });
  }

  function input(key: string, action: string) {
    if (stage === "closed") return;
    if (key === "back" && action === "short") {
      const wasReady = stage === "ready";
      invalidate();
      stage = wasReady ? "closed" : "ready";
      if (wasReady) { if (!drawing) p.exit(); }
      else { attempts.length = 0; if (match) { match.reset(false); showMatchTurn(); } else draw(readyFrame()); }
      return;
    }
    if (key !== "start") return;
    if (action === "release") {
      if (!down) return;
      down = false;
      if (stage === "awaiting-release") lamps(1);
      return;
    }
    if (action !== "press" || down) return;
    const entered = p.now();
    down = true;
    if (stage === "ready" || stage === "result") {
      if (match && stage === "ready" && !turnVisible) {
        if (!drawing) showMatchTurn();
        return;
      }
      invalidate();
      // Start on a result reveals the next player early, but never fires their round.
      if (match && stage === "result") {
        if (match.summary()) match.reset(true);
        showMatchTurn();
        return;
      }
      if (attempts.length === SERIES_LENGTH) attempts.length = 0;
      request = ack = press = null;
      stage = "awaiting-release";
    } else if (stage === "lighting" || stage === "hold") {
      press = entered;
      finish("jump");
    } else if (stage === "extinguishing") {
      press = entered;
      finish("retry");
    } else if (stage === "reacting") {
      press = entered;
      const elapsed = ack === null ? NaN : entered - ack;
      if (!Number.isFinite(elapsed) || elapsed <= 0) finish("retry");
      else if (elapsed > TIMEOUT_MS) finish("timeout");
      // Coarse, provisional elapsed time from draw acknowledgement, not physical onset.
      else finish("reaction", Math.max(10, Math.round(elapsed / 10) * 10));
    }
  }

  if (match) showMatchTurn();
  else draw(readyFrame());
  return { input, state: () => stage };
}
