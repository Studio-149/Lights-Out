import test from "node:test";
import assert from "node:assert/strict";
import { createMenu, type MenuFrame } from "../src/menu.ts";

test("quick run is one Start; wheel selects Five Runs; Back leaves the menu", () => {
  const frames: MenuFrame[] = [], starts: unknown[][] = [];
  let exits = 0;
  const m = createMenu({draw:(f)=>frames.push(f),start:(...args)=>starts.push(args),exit:()=>{exits++;}});
  assert.equal(frames.at(-1)?.text,"QUICK RUN");
  m.input("start","press"); m.input("start","repeat");
  assert.deepEqual(starts,[["quick",true]]);
  m.resume();m.input("encoder","clockwise");assert.equal(frames.at(-1)?.text,"FIVE RUNS");
  m.input("ok","press");m.input("ok","short");
  assert.deepEqual(starts,[["quick",true],["five",false]]);
  m.resume();assert.equal(frames.at(-1)?.text,"FIVE RUNS");
  m.input("back","short");m.input("back","short");assert.equal(exits,1);
});

test("play picker includes three modes and does not duplicate firmware Setup", () => {
  const frames: MenuFrame[] = [];
  const m = createMenu({draw:(f)=>frames.push(f),start:()=>{},exit:()=>{}});
  m.input("encoder","clockwise");
  m.input("encoder","clockwise");
  m.input("encoder","counterclockwise");
  assert.deepEqual(frames.map(f=>[f.text,f.caption]),[
    ["QUICK RUN","1/3  OK SELECT"],["FIVE RUNS","2/3  OK SELECT"],
    ["VERSUS","3/3  OK SELECT"],["FIVE RUNS","2/3  OK SELECT"],
  ]);
});

test("Start on Versus opens the player handoff before arming", () => {
  const starts: unknown[][] = [];
  const m = createMenu({draw:()=>{},start:(...args)=>starts.push(args),exit:()=>{}});
  m.input("encoder","counterclockwise");
  m.input("start","press");
  assert.deepEqual(starts,[["versus",false]]);
});
