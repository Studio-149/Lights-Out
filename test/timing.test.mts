import test from "node:test";
import assert from "node:assert/strict";
import { createGame, HANDOFF_MS, type Frame, type Timing } from "../src/game.ts";

function rig(scores?: { load(): string | null; save(best: string): void }, lightCue?: (count: number) => void, mode?: "quick" | "five" | "versus") {
  let now = 10000, id = 0, exited = 0;
  let delay = false, fail = false;
  let complete: (() => void) | undefined;
  const timers = new Map<number, { at: number; fn(): void }>();
  const frames: Frame[] = [], reports: Timing[] = [];
  const g = createGame({
    scores, lightCue, mode,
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

test("five-run score is the median, not the fastest, and another Start begins a new series", async () => {
  let saved: string | null = null;
  let writes = 0;
  const h = rig({load:()=>saved,save:(v)=>{saved=v;writes++;}}, undefined, "five");
  await h.flush();
  assert.deepEqual(h.frames[0],{kind:"ready",best:null,challenge:true});
  for (const [i,ms] of [300,160,240,470,180].entries()) {
    await h.start(); await h.elapsed(5000 + ms); h.button("press"); await h.flush();
    if (i < 4) {
      assert.equal(writes,0);
      assert.equal((h.frames.at(-1) as Extract<Frame,{kind:"result"}>).caption,`${i+1}/5  START`);
    }
    h.button("release");
  }
  assert.equal(saved,"240");assert.equal(writes,1);
  assert.deepEqual(h.frames.at(-1),{kind:"result",text:"~240 ms",caption:"MEDIAN PB! START",record:true});
  await h.start();await h.elapsed(5200);h.button("press");await h.flush();
  assert.equal((h.frames.at(-1) as Extract<Frame,{kind:"result"}>).caption,"1/5  START");
});

test("jumps and timeouts count as fouls; technical retries do not consume a challenge attempt", async () => {
  const h = rig({load:()=>null,save:()=>{assert.fail("fouled series saved");}}, undefined, "five");
  const caption=()=> (h.frames.at(-1) as Extract<Frame,{kind:"result"}>).caption;
  await h.start();h.button("press");h.button("release");await h.flush();assert.equal(caption(),"1/5  START");
  await h.start();await h.runLateTimer(2000);assert.equal(caption(),"REPEAT 2  START");
  await h.start();await h.elapsed(10000);assert.equal(caption(),"2/5  START");
  for(let i=0;i<3;i++){await h.start();await h.elapsed(5210);h.button("press");h.button("release");await h.flush();}
  assert.deepEqual(h.frames.at(-1),{kind:"result",text:"NO SCORE",caption:"2 FOUL  START",record:false});
  h.back();await h.flush();
  assert.deepEqual(h.frames.at(-1),{kind:"ready",best:null,challenge:true});
});

test("Versus alternates players, shows median winner, swaps rematch order and never uses solo records", async () => {
  const h = rig({load:()=>{assert.fail("read solo best");},save:()=>{assert.fail("wrote solo best");}}, undefined, "versus");
  await h.flush();
  assert.deepEqual(h.frames.at(-1),{kind:"turn",player:1,attempt:1});
  for (const [i,ms] of [310,230,200,210,280,190].entries()) {
    await h.start();await h.elapsed(5000+ms);h.button("press");h.button("release");await h.flush();
    if(i===0)assert.equal((h.frames.at(-1) as Extract<Frame,{kind:"result"}>).caption,"P2 1/3 NEXT");
    if(i===3)assert.equal((h.frames.at(-1) as Extract<Frame,{kind:"result"}>).caption,"P1 3/3 NEXT");
    if(i<5) await h.elapsed(HANDOFF_MS);
  }
  assert.deepEqual(h.frames.at(-1),{kind:"result",text:"P2 WINS",caption:"280 VS 210 MS",record:false});
  await h.start();
  assert.deepEqual(h.frames.at(-1),{kind:"turn",player:2,attempt:1});
  assert.equal(h.g.state(),"ready");
  await h.start();await h.runLateTimer(2000);
  assert.equal((h.frames.at(-1) as Extract<Frame,{kind:"result"}>).caption,"P2 1/3 NEXT");
  await h.elapsed(HANDOFF_MS);
  await h.start();h.button("press");h.button("release");await h.flush();
  assert.equal((h.frames.at(-1) as Extract<Frame,{kind:"result"}>).caption,"5S P1 1/3 NEXT");
});

test("Versus scores repeated fouls as five seconds, including a draw if both foul all attempts", async () => {
  for (const [p1,p2,expected,caption] of [
    [200,200,"DRAW","200 VS 200 MS"], [null,210,"P2 WINS","5000 VS 210 MS"], [null,null,"DRAW","5000 VS 5000 MS"],
  ] as const) {
    const h=rig(undefined,undefined,"versus");
    await h.flush();
    for(let i=0;i<6;i++){
      await h.start();
      const ms=i%2===0?p1:p2;
      if(ms!==null)await h.elapsed(5000+ms);
      h.button("press");h.button("release");await h.flush();
      if(i<5) await h.elapsed(HANDOFF_MS);
    }
    assert.deepEqual(h.frames.at(-1),{kind:"result",text:expected,caption,record:false});
  }
});

test("both Versus players can foul once and still get a meaningful median", async () => {
  const h=rig(undefined,undefined,"versus");
  await h.flush();
  for (const [i,ms] of [null,null,120,190,170,250].entries()) {
    await h.start();
    if (ms!==null) await h.elapsed(5000+ms);
    h.button("press"); h.button("release"); await h.flush();
    if (i===0) assert.equal((h.frames.at(-1) as Extract<Frame,{kind:"result"}>).caption,"5S P2 1/3 NEXT");
    if(i<5) await h.elapsed(HANDOFF_MS);
  }
  assert.deepEqual(h.frames.at(-1),{kind:"result",text:"P1 WINS",caption:"170 VS 250 MS",record:false});
});

test("Versus gives every player a full-screen turn card before another start can arm", async () => {
  const h=rig(undefined,undefined,"versus"); await h.flush();
  assert.deepEqual(h.frames.at(-1),{kind:"turn",player:1,attempt:1});
  await h.start();h.button("press");h.button("release");await h.flush();
  await h.elapsed(HANDOFF_MS-1);assert.equal(h.frames.at(-1)?.kind,"result");
  await h.elapsed(1);assert.deepEqual(h.frames.at(-1),{kind:"turn",player:2,attempt:1});
  await h.start();h.button("press");h.button("release");await h.flush();
  await h.start();assert.deepEqual(h.frames.at(-1),{kind:"turn",player:1,attempt:2});
  assert.equal(h.g.state(),"ready");
  await h.start();assert.equal(h.g.state(),"lighting");
});
