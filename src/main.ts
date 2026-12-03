import { device } from "@shared/device";
import manifest from "./appmeta/manifest.json";
import { createGame, type Frame } from "./game";

type Elements = Parameters<typeof device.DisplayDraw>[0]["elements"];
function rectangle(id: string, x: number, y: number, width: number, height: number, color: string, z: number, radius = 0): Elements[number] {
  return { type: "rectangle", id, x, y, width, height, radius, fill: "solid", fill_colors: [color], border_width: 0, z_index: z };
}

function elements(frame: Frame): Elements {
  const full = (z: number) => rectangle("cover", 0, 0, 72, 16, "#000000FF", z);
  if (frame.kind === "black") return [full(10)];
  const result: Elements = [full(0)];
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
  const warning = frame.kind === "result" && (frame.text === "JUMP START" || frame.text === "TOO LATE");
  const accent = grid ? clear : frame.kind === "ready" ? "#FF3047FF" : frame.record ? "#66F1B8FF" : warning ? "#FF8855FF" : "#787E8AFF";
  const subdued = grid ? clear : "#444856FF";
  result.push(
    rectangle("rail", 0, 2, 1, 12, accent, 1),
    rectangle("curb1", 70, 2, 2, 2, accent, 1),
    rectangle("curb2", 69, 5, 3, 1, subdued, 1),
    rectangle("curb3", 70, 8, 2, 2, accent, 1),
    rectangle("curb4", 69, 11, 3, 1, subdued, 1),
  );
  const title = grid ? " " : frame.kind === "ready" ? "LIGHTS OUT" : frame.text === "JUMP START" ? "TOO SOON" : frame.text.toUpperCase();
  const sub = grid ? " " : frame.kind === "ready" ? (frame.best === null ? "PRESS START" : "BEST ~" + frame.best + "  START") : frame.caption;
  result.push(
    { type: "text", id: "title", text: title, font: "bold", color: "#F4F5F9FF", align: "top_mid", x: 34, y: 1, z_index: 2 },
    { type: "text", id: "subtitle", text: sub, font: "tiny", color: frame.kind === "result" && frame.record ? accent : "#B9BEC8FF", align: "top_mid", x: 34, y: 10, z_index: 2 },
  );
  return result;
}

// Do not beep until the app's own startup setting is known.
let cuesEnabled = false;
void device.AppsSettingsGet({ app_id: manifest.id }).then((settings) => {
  cuesEnabled = settings.values?.start_sound !== false;
}, () => { cuesEnabled = true; });

let unbind: () => void;
const game = createGame({
  now: () => Date.now(),
  random: () => Math.random(),
  later: (fn, ms) => setTimeout(fn, ms),
  cancel: (id) => clearTimeout(id),
  draw: async (frame) => {
    await device.DisplayDraw({ application_name: manifest.id, priority: 50, elements: elements(frame) });
  },
  lightCue: () => {
    if (!cuesEnabled) return;
    void fetch("http://localhost/api/audio/play", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ application_name: manifest.id, path: "sounds/grid-pip.snd" }),
    }).then((response) => {
      if (!response.ok) console.log("lights-out cue unavailable: " + response.status);
    }, () => {});
  },
  report: (timing) => console.log("lights-out " + JSON.stringify(timing)),
  scores: {
    load: () => localStorage.getItem("best-approx-ms-v1"),
    save: (best) => localStorage.setItem("best-approx-ms-v1", best),
  },
  exit: () => { setTimeout(() => unbind(), 0); },
});
unbind = listen("input", (event) => game.input(event.key, event.action));
