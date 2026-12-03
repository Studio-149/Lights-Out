export type PlayMode = "quick" | "five" | "versus";
export type MenuFrame = { kind: "menu"; text: string; caption: string };
type MenuPorts = {
  draw(frame: MenuFrame): void;
  start(mode: PlayMode, immediate: boolean): void;
  exit(): void;
};

const ids = ["quick", "five", "versus"] as const;
const labels = ["QUICK RUN", "FIVE RUNS", "VERSUS"];

export function createMenu(p: MenuPorts) {
  let index = 0;
  let page: "menu" | "playing" | "closed" = "menu";

  function paint() {
    p.draw({ kind: "menu", text: labels[index], caption: (index + 1) + "/3  OK SELECT" });
  }

  function input(key: string, action: string) {
    if (page !== "menu") return;
    if (key === "back" && action === "short") {
      page = "closed"; p.exit(); return;
    }
    if (key === "encoder" && (action === "clockwise" || action === "counterclockwise")) {
      index = (index + (action === "clockwise" ? 1 : ids.length - 1)) % ids.length;
      paint();
      return;
    }
    const start = key === "start" && action === "press";
    if (!start && !(key === "ok" && action === "short")) return;
    page = "playing";
    p.start(ids[index], start && ids[index] !== "versus");
  }

  paint();
  return { input, resume: () => { if (page === "playing") { page = "menu"; paint(); } } };
}
