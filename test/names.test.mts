import test from "node:test";
import assert from "node:assert/strict";
import { playerName } from "../src/names.ts";

test("Versus labels keep common Turkish characters readable and fall back for an empty name", () => {
  assert.equal(playerName(" Özge ",1),"OZGE");
  assert.equal(playerName("İlker",2),"ILKER");
  assert.equal(playerName("🏁",1),"PLAYER 1");
  assert.equal(playerName(undefined,2),"PLAYER 2");
  assert.equal(playerName("ABCDEFGHIJK",2),"ABCDEFGHI");
});
