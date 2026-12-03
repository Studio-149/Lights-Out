export type Stage = "ready" | "awaiting-release" | "lighting" | "hold" | "extinguishing" | "reacting" | "result" | "closed";
export type Frame =
  | { kind: "ready"; best: number | null; sound?: "SOUND OFF" | "SOUND ON" }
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
  audio?: { load(): string | null; save(value: "off" | "on"): void };
  scores?: { load(): string | null; save(best: string): void };
};
type Work = { frame: Frame; token: number; onStart?: () => void; onAck?: () => void };

export const LIGHT_MS = 1000;
export const TIMEOUT_MS = 5000;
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
  let best = readBest(p);
  let muted = false;
  try { muted = p.audio?.load() === "off"; } catch { /* Default to sound. */ }
  let lastResult: Extract<Frame, { kind: "result" }> | undefined;
  let stage: Stage = "ready";
  let token = 0;
  let down = false;
  let timer: number | undefined;
  let queued: Work | undefined;
  let drawing = false;
  let request: number | null = null;
  let ack: number | null = null;
  let press: number | null = null;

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
    let text: string;
    let record = false;
    if (outcome === "reaction" && elapsed !== undefined) {
      text = "~" + String(elapsed) + " ms";
      if (best === null || elapsed < best) {
        best = elapsed;
        record = true;
        // Never access storage during the stimulus or reaction window.
        try { p.scores?.save(String(best)); } catch { /* Keep the session best. */ }
      }
    }
    else if (outcome === "jump") text = "JUMP START";
    else if (outcome === "timeout") text = "TOO LATE";
    else text = "RETRY";
    const caption = record ? "PB!  START AGAIN" : outcome === "reaction" && best !== null ? "BEST ~" + best + "  START" : "START TO RETRY";
    lastResult = { kind: "result", text, caption, record };
    draw(lastResult);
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
      try { if (!muted) p.lightCue?.(count); } catch { /* Audio is optional. */ }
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
    if (key === "ok" && action === "short") {
      if (stage === "ready" || stage === "result") {
        muted = !muted;
        try { p.audio?.save(muted ? "off" : "on"); } catch { /* Keep the session setting. */ }
        const label = muted ? "SOUND OFF" : "SOUND ON";
        if (stage === "result" && lastResult) draw({ ...lastResult, caption: label });
        else draw({ kind: "ready", best, sound: label });
      }
      return;
    }
    if (key === "back" && action === "short") {
      const wasReady = stage === "ready";
      invalidate();
      stage = wasReady ? "closed" : "ready";
      if (wasReady) { if (!drawing) p.exit(); }
      else draw({ kind: "ready", best });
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
      invalidate();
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

  draw({ kind: "ready", best });
  return { input, state: () => stage };
}
