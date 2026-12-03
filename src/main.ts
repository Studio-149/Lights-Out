import { device } from "@shared/device";
import manifest from "./appmeta/manifest.json";
import { createGame, type Frame } from "./game";
import { createMenu, type MenuFrame, type PlayMode } from "./menu";
import { VERSUS_LENGTH } from "./match.ts";
import { playerName } from "./names";

let playerNames = ["PLAYER 1", "PLAYER 2"];

type Elements = Parameters<typeof device.DisplayDraw>[0]["elements"];
function rectangle(id: string, x: number, y: number, width: number, height: number, color: string, z: number, radius = 0): Elements[number] {
  return { type: "rectangle", id, x, y, width, height, radius, fill: "solid", fill_colors: [color], border_width: 0, z_index: z };
}

function elements(frame: Frame | MenuFrame): Elements {
  const full = (z: number, color = "#000000FF") => rectangle("cover", 0, 0, 72, 16, color, z);
  if (frame.kind === "black") return [full(10)];
  const turn = frame.kind === "turn";
  const result: Elements = [full(0, turn ? (frame.player === 1 ? "#260810FF" : "#07172DFF") : "#000000FF")];
  const clear = "#00000000";
  const grid = frame.kind === "lamps";
  for (let i = 0; i < 5; i++) {
    const active = grid && i < frame.count;
    result.push(
      rectangle("socket" + i, 2 + 14 * i, 2, 12, 12, grid ? (active ? "#661321FF" : "#1C1117FF") : clear, 1, 3),
      rectangle("lamp" + i, 4 + 14 * i, 4, 8, 8, grid ? (active ? "#FF293EFF" : "#340E17FF") : clear, 2, 2),
    );
  }
  // The draw service retains elements by ID; explicitly hide the other page's elements.
  const warning = frame.kind === "result" && (frame.text === "JUMP START" || frame.text === "TOO LATE" || frame.text === "NO SCORE");
  const accent = grid || turn ? clear : frame.kind !== "result" ? "#FF3047FF" : frame.record ? "#66F1B8FF" : warning ? "#FF8855FF" : "#787E8AFF";
  const subdued = grid || turn ? clear : "#444856FF";
  result.push(
    rectangle("rail", 0, 2, 1, 12, accent, 1),
    rectangle("curb1", 70, 2, 2, 2, accent, 1),
    rectangle("curb2", 69, 5, 3, 1, subdued, 1),
    rectangle("curb3", 70, 8, 2, 2, accent, 1),
    rectangle("curb4", 69, 11, 3, 1, subdued, 1),
  );
  const title = grid ? " " : frame.kind === "turn" ? playerNames[frame.player - 1] : frame.kind === "ready" ? (frame.challenge ? "FIVE RUNS" : "LIGHTS OUT") : frame.text === "JUMP START" ? "TOO SOON" : frame.text.toUpperCase();
  const sub = grid ? " " : frame.kind === "turn" ? frame.attempt + "/" + VERSUS_LENGTH + "  START" : frame.kind === "ready" ? (frame.best === null ? "PRESS START" : "BEST ~" + frame.best + "  START") : frame.caption;
  result.push(
    { type: "text", id: "title", text: title, font: "bold", color: "#F4F5F9FF", align: "top_mid", x: 34, y: 1, z_index: 2 },
    { type: "text", id: "subtitle", text: sub, font: "tiny", color: frame.kind === "result" && frame.record ? accent : "#B9BEC8FF", align: "top_mid", x: 34, y: 10, z_index: 2 },
  );
  return result;
}

let game: ReturnType<typeof createGame> | undefined;
let menu: ReturnType<typeof createMenu> | undefined;
let displayTail: Promise<void> = Promise.resolve();
let selectionRender = 0;
let sound = true;

function draw(frame: Frame | MenuFrame, stillWanted = () => true): Promise<void> {
  const request = displayTail.then(async () => {
    if (stillWanted()) {
      await device.DisplayDraw({ application_name: manifest.id, priority: 50, elements: elements(frame) });
    }
  });
  // Keep the display lane usable after an error; the game still sees the error for this frame.
  displayTail = request.catch(() => {});
  return request;
}

const unbind = listen("input", (event) => {
  if (game) game.input(event.key, event.action);
  else menu?.input(event.key, event.action);
});

function startGame(mode: PlayMode, immediate: boolean) {
  selectionRender++;
  const recordKey = mode === "five" ? "best-five-median-v1" : "best-approx-ms-v1";
  game = createGame({
    mode,
    now: () => Date.now(),
    random: () => Math.random(),
    later: (fn, ms) => setTimeout(fn, ms),
    cancel: (id) => clearTimeout(id),
    draw: (frame) => draw(frame),
    lightCue: () => {
      if (!sound) return;
      void fetch("http://localhost/api/audio/play", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ application_name: manifest.id, path: "sounds/grid-pip.snd" }),
      }).then((response) => {
        if (!response.ok) console.log("lights-out cue unavailable: " + response.status);
      }, () => {});
    },
    report: (timing) => console.log("lights-out " + JSON.stringify(timing)),
    scores: mode === "versus" ? undefined : {
      load: () => localStorage.getItem(recordKey),
      save: (best) => localStorage.setItem(recordKey, best),
    },
    exit: () => { game = undefined; menu?.resume(); },
  });
  if (immediate) game.input("start", "press");
}

function boot(values?: Record<string, unknown>) {
  sound = values?.start_sound !== false;
  playerNames = [playerName(values?.player_one, 1), playerName(values?.player_two, 2)];
  menu = createMenu({
    draw: (frame) => {
      const current = ++selectionRender;
      void draw(frame, () => !game && current === selectionRender).catch(() => {});
    },
    start: startGame,
    exit: () => { selectionRender++; setTimeout(unbind, 0); },
  });
}

void device.AppsSettingsGet({ app_id: manifest.id }).then((settings) => {
  boot(settings.values);
}, () => { boot(); });
