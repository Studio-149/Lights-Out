"""Generate the native icon pair, README logo, and original race cue. Stdlib only."""
from pathlib import Path
import math
import struct
import zlib

root = Path(__file__).resolve().parents[1]
palette = {
    ".": (0, 0, 0, 0), "k": (27, 21, 28, 255), "r": (255, 43, 61, 255),
    "w": (237, 241, 247, 255), "g": (143, 148, 157, 255),
}
front = [
    ".kkkkkk.",
    "kkkkrkkk",
    "krrrrrrk",
    "kkkkkkkk",
    "krkwwkrk",
    "kkwwwwkk",
    "kwwwwwwk",
    ".kkkkkk.",
]
back = [
    "..ggggggg..",
    ".gkkkkkkkg.",
    "gkkwkwkwkkg",
    "gkkkkkkkkkg",
    "gkkkwkwkkkg",
    "gkkkkkkkkkg",
    "gkkkkwkkkkg",
    "gkkkwwwkkkg",
    "gkkwwwwwkkg",
    ".gkkkkkkkg.",
    "..ggggggg..",
]
# Under the native 8x8 constraint, use the same five-lamp 3+2 arrangement.
front[1] = "kkrkrkrk"
front[2] = "kkkkkkkk"

def png(rows):
    w, h = len(rows[0]), len(rows)
    assert all(len(row) == w for row in rows)
    def chunk(tag, b):
        return struct.pack(">I", len(b)) + tag + b + struct.pack(">I", zlib.crc32(tag + b))
    pixels = b"".join(b"\0" + b"".join(bytes(palette[px]) for px in row) for row in rows)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(pixels, 9)) + chunk(b"IEND", b"")

for rows, suffix in [(front, "front_8x8"), (back, "back_11x11")]:
    (root / f"src/appmeta/icon_{suffix}.png").write_bytes(png(rows))

logo = """<svg xmlns="http://www.w3.org/2000/svg" width="640" height="180" viewBox="0 0 640 180" role="img" aria-labelledby="name">
<title id="name">Lights Out, a race-start reaction game by Studio 149</title>
<rect width="640" height="180" rx="18" fill="#121318"/>
<path d="M37 139h109l-12 8H37z" fill="#ff3047"/>
<g fill="#ff3047">
<rect x="37" y="46" width="13" height="13" rx="4"/><rect x="61" y="46" width="13" height="13" rx="4"/><rect x="85" y="46" width="13" height="13" rx="4"/><rect x="109" y="46" width="13" height="13" rx="4"/><rect x="133" y="46" width="13" height="13" rx="4"/>
</g>
<path d="M55 115h72l-18-32H73z" fill="#edf1f7"/><path d="M89 89h4v11h-4z" fill="#121318"/>
<text x="177" y="102" fill="#edf1f7" font-family="system-ui,sans-serif" font-size="55" font-weight="800" letter-spacing="2">LIGHTS OUT</text>
<text x="182" y="138" fill="#a2a5af" font-family="monospace" font-size="16" letter-spacing="2">RACE START  /  STUDIO 149</text>
</svg>
"""
(root / "design/lights-out.svg").write_text(logo, encoding="utf-8")

# BUSY firmware 1.5.1 uses raw mono PCM signed 16-bit little-endian at 44.1 kHz.
# Two short swept tones suggest a race buzzer; no recording, clipping or tail at lights-out.
rate = 44100
buf = bytearray()
phase = 0.0
for i in range(round(0.145 * rate)):
    t = i / rate
    seg = t if t < 0.057 else t - 0.072
    value = 0.0
    length = 0.057 if t < 0.057 else 0.073
    if 0 <= seg < length:
        f = (540 if t < 0.057 else 760) + 620 * seg
        phase += math.tau * f / rate
        env = min(1.0, seg / 0.005, (length - seg) / 0.019)
        value = env * (0.25 * math.sin(phase) + 0.055 * math.sin(phase * 2))
    buf.extend(struct.pack("<h", round(value * 32767)))
(root / "src/sounds/grid-ready.snd").write_bytes(buf)
