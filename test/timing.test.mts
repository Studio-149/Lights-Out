import test from "node:test";
import assert from "node:assert/strict";
import { createGame, type Frame, type Timing } from "../src/game.ts";

function rig(scores?: { load(): string | null; save(best: string): void }, lightCue?: (count: number) => void, audio?: { load(): string | null; save(value: "off" | "on"): void }) {
  let now = 10000, id = 0, exited = 0;
  let delay = false, fail = false;
  let complete: (() => void) | undefined;
  const timers = new Map<number, { at: number; fn(): void }>();
  const frames: Frame[] = [], reports: Timing[] = [];
  const g = createGame({
    scores, lightCue, audio,
    now: () => now,
    random: () => 0,
    later: (fn, ms) => { timers.set(++id, { at: now + ms, fn }); return id; },
    cancel: (key) => { timers.delete(key); },
    draw: async (frame) => {
      frames.push(frame);
      if (fail) { fail = false; throw Error("mock draw failure"); }
      if (delay) { delay = false; await new Promise<void>((resolve) => { complete = resolve; }); }
    },
    report: (r) => reports.push(r),
    exit: () => { exited++; },
  });
  const flush = async () => { for (let i = 0; i < 10; i++) await Promise.resolve(); };
  const button = (action: string) => g.input("start", action);
  const back = () => g.input("back", "short");
  const elapsed = async (ms: number) => {
    const until = now + ms;
    while (true) {
      const first = [...timers].sort((a, b) => a[1].at - b[1].at)[0];
      if (!first || first[1].at > until) break;
      timers.delete(first[0]); now = first[1].at; first[1].fn(); await flush();
    }
    now = until;
  };
  const start = async () => { button("press"); button("release"); await flush(); };
  return { g, flush, frames, reports, elapsed, button, back, start, exits: () => exited,
    delay: () => { delay = true; }, fail: () => { fail = true; },
    complete: async () => { assert.ok(complete); complete(); await flush(); },
    jumpClock: (delta: number) => { now += delta; },
    runLateTimer: async (delta: number) => {
      const next = [...timers][0];
      assert.ok(next);
      timers.delete(next[0]); now = next[1].at + delta; next[1].fn(); await flush();
    },
  };
}

test("arming waits for release; ignored events and duplicate presses do not count", async () => {
  const h = rig(); await h.flush();
  h.button("press"); h.button("press"); h.button("long"); h.button("repeat"); h.button("short");
  await h.elapsed(8000);
  assert.equal(h.g.state(), "awaiting-release"); assert.equal(h.reports.length, 0);
  h.button("release"); h.button("short"); await h.flush();
  await h.elapsed(5000);
  assert.deepEqual(h.frames.map(x => x.kind === "lamps" ? x.count : x.kind), ["ready",1,2,3,4,5,"black"]);
  await h.elapsed(214);
  h.button("press"); h.button("press"); h.button("short");
  assert.equal(h.reports.length, 1);
  assert.equal(h.reports[0].sinceAck, 214);
  assert.equal(h.reports[0].sinceRequest, 214);
  assert.equal(h.frames.at(-1)?.kind, "result");
});

test("clearly early in either phase is a jump; held press cannot start a second round", async () => {
  for (const phase of [0, 4000]) {
    const h = rig(); await h.start(); await h.elapsed(phase);
    h.button("press"); h.button("repeat"); h.button("press"); await h.flush();
    assert.equal(h.reports[0].outcome, "jump"); assert.equal(h.g.state(), "result");
    h.button("release"); h.button("short"); assert.equal(h.g.state(), "result");
    await h.start(); assert.equal(h.g.state(), "lighting");
  }
});

test("a press during the blank draw is unscored and a stale completion cannot restart it", async () => {
  const h = rig(); await h.start(); await h.elapsed(4000);
  h.delay(); await h.elapsed(1000); assert.equal(h.g.state(), "extinguishing");
  h.button("press"); assert.equal(h.reports[0].outcome, "retry"); assert.equal(h.reports[0].ack, null);
  await h.complete();
  assert.equal(h.g.state(), "result"); await h.elapsed(6000); assert.equal(h.reports.length, 1);
});

test("Back cancels every active phase; from Ready it exits", async () => {
  for (const phase of ["awaiting-release", "lighting", "hold", "extinguishing", "reacting"]) {
    const h = rig(); await h.flush();
    if (phase === "awaiting-release") h.button("press");
    else await h.start();
    if (phase === "hold") await h.elapsed(4000);
    if (phase === "extinguishing") { await h.elapsed(4000); h.delay(); await h.elapsed(1000); }
    if (phase === "reacting") await h.elapsed(5000);
    assert.equal(h.g.state(), phase);
    h.back();
    if (phase === "extinguishing") await h.complete();
    await h.elapsed(10000); assert.equal(h.g.state(), "ready");
    assert.equal(h.frames.at(-1)?.kind, "ready"); assert.equal(h.reports.length, 0);
    h.back(); await h.flush(); assert.equal(h.exits(), 1);
  }
});

test("timeout and draw failure cannot create a score", async () => {
  const t = rig(); await t.start(); await t.elapsed(10000); assert.equal(t.reports[0].outcome, "timeout");
  const f = rig(); await f.start(); await f.elapsed(4000); f.fail(); await f.elapsed(1000);
  assert.equal(f.reports[0].outcome, "retry"); assert.equal(f.reports[0].ack, null);
});

test("detectable clock change and a stalled draw are unscored", async () => {
  const h = rig(); await h.start(); await h.elapsed(5000); h.jumpClock(-100); h.button("press");
  assert.equal(h.reports[0].outcome, "retry");
  const d = rig(); await d.start(); await d.elapsed(4000); d.delay(); await d.elapsed(1000);
  await d.elapsed(1100); await d.complete(); assert.equal(d.reports[0].outcome, "retry");
  const t = rig(); await t.start(); await t.runLateTimer(2000); assert.equal(t.reports[0].outcome, "retry");
});

test("first correct reaction saves; slower retries and false starts cannot overwrite it", async () => {
  let stored: string | null = null;
  let writes = 0;
  const scores = { load: () => stored, save: (v: string) => { stored = v; writes++; } };
  const h = rig(scores); await h.start(); await h.elapsed(5000);
  assert.equal(writes, 0);
  await h.elapsed(218); h.button("press"); await h.flush();
  assert.equal(stored, "220"); assert.equal(writes, 1);
  assert.deepEqual(h.frames.at(-1), {kind:"result",text:"~220 ms",caption:"PB!  START AGAIN",record:true});
  h.button("press"); await h.flush(); assert.equal(h.g.state(), "result");
  h.button("release"); await h.start(); await h.elapsed(5000);
  await h.elapsed(320); h.button("press"); await h.flush();
  assert.equal(writes, 1); assert.equal(stored, "220");
  h.button("release"); await h.start(); h.button("press"); await h.flush();
  assert.equal(writes, 1);
  const reopened = rig(scores); await reopened.flush();
  assert.deepEqual(reopened.frames[0], {kind:"ready",best:220});
  await reopened.start(); await reopened.elapsed(5169); reopened.button("press"); await reopened.flush();
  assert.equal(stored, "170"); assert.equal(writes, 2);
});

test("bad or unavailable storage never blocks the game or shows an invalid best", async () => {
  for (const raw of ["NaN","-10","3e2","5001","221","0"]) {
    const h = rig({load:()=>raw,save:()=>{throw new Error("unavailable");}});
    await h.flush(); assert.deepEqual(h.frames[0], {kind:"ready",best:null});
    await h.start(); await h.elapsed(5200);h.button("press");await h.flush();
    assert.equal(h.reports[0].outcome,"reaction");
    h.back();await h.flush();assert.deepEqual(h.frames.at(-1),{kind:"ready",best:200});
  }
});

test("plays exactly one cue per acknowledged red light, never for lights out", async () => {
  const cues: number[] = [];
  const h = rig(undefined, (count) => { cues.push(count); });
  await h.start(); await h.elapsed(5000); await h.elapsed(210);
  h.button("press"); await h.flush();
  assert.deepEqual(cues, [1, 2, 3, 4, 5]);
  assert.equal(h.reports[0].sinceAck, 210);
});

test("cancelled or failed red draws do not beep", async () => {
  const cues: number[] = [];
  const h = rig(undefined, (count) => { cues.push(count); });
  await h.flush(); h.delay(); await h.start(); h.back(); await h.complete();
  assert.deepEqual(cues, []);
  h.fail(); await h.start();
  assert.deepEqual(cues, []);
});

test("wheel mutes between rounds only, preserves the result, and saves game-only sound", async () => {
  let pref: string | null = null;
  let writes = 0;
  const audio = { load: () => pref, save: (v: string) => { pref = v; writes++; } };
  const cues: number[] = [];
  const h = rig(undefined, (n) => cues.push(n), audio);
  await h.flush();
  h.g.input("ok","press"); h.g.input("ok","repeat"); h.g.input("ok","release");
  assert.equal(writes,0);
  h.g.input("ok","short"); await h.flush();
  assert.equal(pref,"off");
  assert.deepEqual(h.frames.at(-1),{kind:"ready",best:null,sound:"SOUND OFF"});
  await h.start();h.g.input("ok","short");
  await h.elapsed(5000);h.g.input("ok","short");
  await h.elapsed(210);h.button("press");await h.flush();
  assert.equal(writes,1);assert.deepEqual(cues,[]);
  const result=h.frames.at(-1);
  assert.equal(result?.kind,"result");
  h.button("release");h.g.input("ok","short");await h.flush();
  assert.equal(pref,"on");assert.deepEqual(h.frames.at(-1),{...result,caption:"SOUND ON"});
  await h.start();await h.elapsed(5000);assert.deepEqual(cues,[1,2,3,4,5]);
  pref="off";
  const reopened=rig(undefined,(n)=>cues.push(n),audio);
  await reopened.start();await reopened.elapsed(5000);
  assert.deepEqual(cues,[1,2,3,4,5]);
});
