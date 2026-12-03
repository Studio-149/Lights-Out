export type PlayMode = "quick" | "five";
export type MenuFrame = { kind: "menu" | "setup"; text: string; caption: string };
type MenuPorts = {
  sound: boolean;
  draw(frame: MenuFrame): void;
  saveSound(enabled: boolean): void;
  start(mode: PlayMode, immediate: boolean, sound: boolean): void;
  exit(): void;
};
const items = ["QUICK RUN", "FIVE RUNS", "SETUP"];

export function createMenu(p: MenuPorts) {
  let index = 0;
  let page: "menu" | "setup" | "playing" | "closed" = "menu";
  let sound = p.sound;

  function paint() {
    if (page === "setup") {
      p.draw({ kind: "setup", text: sound ? "SOUND ON" : "SOUND OFF", caption: "OK TOGGLE  BACK" });
    } else if (page === "menu") {
      p.draw({ kind: "menu", text: items[index], caption: (index + 1) + "/3  OK SELECT" });
    }
  }

  function input(key: string, action: string) {
    if (page === "playing" || page === "closed") return;
    if (key === "back" && action === "short") {
      if (page === "setup") { page = "menu"; paint(); }
      else { page = "closed"; p.exit(); }
      return;
    }
    const ok = key === "ok" && action === "short";
    if (page === "setup") {
      if (ok) {
        sound = !sound;
        try { p.saveSound(sound); } catch { /* The current session still respects the choice. */ }
        paint();
      }
      return;
    }
    if (key === "encoder" && (action === "clockwise" || action === "counterclockwise")) {
      index = (index + (action === "clockwise" ? 1 : items.length - 1)) % items.length;
      paint();
      return;
    }
    const start = key === "start" && action === "press";
    if (!ok && !start) return;
    if (index === 2) { if (ok) { page = "setup"; paint(); } return; }
    page = "playing";
    p.start(index === 0 ? "quick" : "five", start, sound);
  }

  paint();
  return { input, resume: () => { if (page === "playing") { page = "menu"; paint(); } } };
}
