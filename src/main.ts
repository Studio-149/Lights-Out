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
  for (let i = 0; i < 5; i++) {
    const color = frame.kind === "lamps" ? (i < frame.count ? "#FF2222FF" : "#330808FF") : "#000000FF";
    result.push(rectangle("lamp" + i, 3 + 14 * i, 3, 10, 10, color, 1, 3));
  }
  const title = frame.kind === "ready" ? "LIGHTS OUT" : frame.kind === "result" ? frame.text : " ";
  const sub = frame.kind === "ready" ? (frame.best === null ? "PRESS START" : "BEST ~" + frame.best + "  START") : frame.kind === "result" ? frame.caption : " ";
  result.push(
    { type: "text", id: "title", text: title, font: "bold", color: frame.kind === "result" && frame.record ? "#77FFB8FF" : "#FFFFFFFF", align: "top_mid", x: 36, y: 1, z_index: 2 },
    { type: "text", id: "subtitle", text: sub, font: "tiny", color: "#BBBBBBFF", align: "top_mid", x: 36, y: 10, z_index: 2 },
  );
  return result;
}

let unbind: () => void;
const game = createGame({
  now: () => Date.now(),
  random: () => Math.random(),
  later: (fn, ms) => setTimeout(fn, ms),
  cancel: (id) => clearTimeout(id),
  draw: async (frame) => {
    await device.DisplayDraw({ application_name: manifest.id, priority: 50, elements: elements(frame) });
  },
  report: (timing) => console.log("lights-out " + JSON.stringify(timing)),
  scores: {
    load: () => localStorage.getItem("best-approx-ms-v1"),
    save: (best) => localStorage.setItem("best-approx-ms-v1", best),
  },
  exit: () => { setTimeout(() => unbind(), 0); },
});
unbind = listen("input", (event) => game.input(event.key, event.action));
