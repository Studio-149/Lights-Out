export type PlayMode = "quick" | "five";
export type MenuFrame = { kind: "menu"; text: string; caption: string };
type MenuPorts = {
  draw(frame: MenuFrame): void;
  start(mode: PlayMode, immediate: boolean): void;
  exit(): void;
};

export function createMenu(p: MenuPorts) {
  let index = 0;
  let page: "menu" | "playing" | "closed" = "menu";

  function paint() {
    p.draw({ kind: "menu", text: index === 0 ? "QUICK RUN" : "FIVE RUNS", caption: (index + 1) + "/2  OK SELECT" });
  }

  function input(key: string, action: string) {
    if (page !== "menu") return;
    if (key === "back" && action === "short") {
      page = "closed"; p.exit(); return;
    }
    if (key === "encoder" && (action === "clockwise" || action === "counterclockwise")) {
      index = 1 - index;
      paint();
      return;
    }
    const start = key === "start" && action === "press";
    if (!start && !(key === "ok" && action === "short")) return;
    page = "playing";
    p.start(index === 0 ? "quick" : "five", start);
  }

  paint();
  return { input, resume: () => { if (page === "playing") { page = "menu"; paint(); } } };
}
