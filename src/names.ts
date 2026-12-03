const letters: Record<string, string> = {
  "Ç": "C", "Ğ": "G", "İ": "I", "Ö": "O", "Ş": "S", "Ü": "U",
  "Ä": "A", "ẞ": "S", "É": "E", "È": "E", "Ê": "E", "Á": "A", "À": "A", "Ñ": "N",
};

export function playerName(value: unknown, player: 1 | 2): string {
  if (typeof value !== "string") return "PLAYER " + player;
  const title = value.toUpperCase().split("").map((c) => letters[c] ?? c).join("")
    .replace(/[^A-Z0-9 .-]/g, "").trim().replace(/ +/g, " ").slice(0, 9);
  return /[A-Z0-9]/.test(title) ? title : "PLAYER " + player;
}
