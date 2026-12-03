import test from "node:test";
import assert from "node:assert/strict";
import { createMenu, type MenuFrame } from "../src/menu.ts";

test("quick run is one Start; wheel selects Five Runs; Back leaves the menu", () => {
  const frames: MenuFrame[] = [], starts: unknown[][] = [];
  let exits = 0;
  const m = createMenu({sound:true, draw:(f)=>frames.push(f),saveSound:()=>{},start:(...args)=>starts.push(args),exit:()=>{exits++;}});
  assert.equal(frames.at(-1)?.text,"QUICK RUN");
  m.input("start","press"); m.input("start","repeat");
  assert.deepEqual(starts,[["quick",true,true]]);
  m.resume();m.input("encoder","clockwise");assert.equal(frames.at(-1)?.text,"FIVE RUNS");
  m.input("ok","press");m.input("ok","short");
  assert.deepEqual(starts,[["quick",true,true],["five",false,true]]);
  m.resume();assert.equal(frames.at(-1)?.text,"FIVE RUNS");
  m.input("back","short");m.input("back","short");assert.equal(exits,1);
});

test("Setup toggles sound only on OK and the next game inherits it", () => {
  const frames: MenuFrame[] = [], saves: boolean[] = [], starts: unknown[][] = [];
  const m = createMenu({sound:true,draw:(f)=>frames.push(f),saveSound:(v)=>saves.push(v),start:(...a)=>starts.push(a),exit:()=>{}});
  m.input("encoder","counterclockwise");assert.equal(frames.at(-1)?.text,"SETUP");
  m.input("ok","short");assert.equal(frames.at(-1)?.text,"SOUND ON");
  m.input("start","press");m.input("ok","long");assert.deepEqual(saves,[]);
  m.input("ok","short");assert.equal(frames.at(-1)?.text,"SOUND OFF");assert.deepEqual(saves,[false]);
  m.input("back","short");m.input("encoder","clockwise");m.input("start","press");
  assert.deepEqual(starts,[["quick",true,false]]);
});
