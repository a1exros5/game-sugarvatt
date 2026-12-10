from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "assets" / "npcs"
OUT.mkdir(parents=True, exist_ok=True)
INK = "#211629"
CREAM = "#fff0df"
PINK = "#f06aa9"


def save(image: Image.Image, name: str, scale: int = 4) -> None:
    image.resize((image.width * scale, image.height * scale), Image.Resampling.NEAREST).save(OUT / name)


# Кот Барабан: силуэт и палочки читаются даже при небольшом игровом размере.
cat = Image.new("RGBA", (64, 68), (0, 0, 0, 0))
d = ImageDraw.Draw(cat)
d.line([(18, 48), (8, 51), (6, 43), (10, 36)], fill=INK, width=8)
d.line([(18, 48), (8, 51), (6, 43), (10, 36)], fill="#b96545", width=4)
d.line([(19, 31), (49, 59)], fill=INK, width=5)
d.line([(19, 31), (49, 59)], fill="#e8bd7d", width=2)
d.line([(46, 29), (17, 60)], fill=INK, width=5)
d.line([(46, 29), (17, 60)], fill="#e8bd7d", width=2)
d.ellipse((17, 29, 48, 61), fill="#c9744f", outline=INK, width=3)
d.polygon([(15, 18), (17, 3), (29, 12), (43, 11), (51, 3), (52, 23)], fill=INK)
d.polygon([(19, 16), (20, 8), (27, 14)], fill="#ef9b9d")
d.polygon([(44, 14), (49, 8), (49, 18)], fill="#ef9b9d")
d.rounded_rectangle((13, 11, 51, 40), radius=10, fill="#d98359", outline=INK, width=3)
d.polygon([(20, 31), (31, 38), (44, 30), (40, 42), (24, 42)], fill=CREAM)
d.ellipse((21, 21, 28, 29), fill=INK)
d.ellipse((38, 21, 45, 29), fill=INK)
d.point((24, 22), fill="#8ed8cd")
d.point((41, 22), fill="#8ed8cd")
d.polygon([(31, 29), (35, 29), (33, 32)], fill=PINK)
d.line([(33, 32), (29, 34)], fill=INK, width=1)
d.line([(33, 32), (37, 34)], fill=INK, width=1)
d.rectangle((18, 38, 47, 43), fill=INK)
d.rectangle((20, 38, 45, 40), fill=PINK)
d.ellipse((29, 39, 36, 47), fill="#ffd166", outline=INK, width=2)
d.ellipse((15, 55, 30, 64), fill="#d98359", outline=INK, width=2)
d.ellipse((36, 55, 51, 64), fill="#d98359", outline=INK, width=2)
d.line([(16, 28), (7, 26)], fill=INK, width=1)
d.line([(16, 32), (6, 34)], fill=INK, width=1)
d.line([(49, 28), (58, 26)], fill=INK, width=1)
d.line([(49, 32), (59, 34)], fill=INK, width=1)
save(cat, "cat.png")

# Говорящий усилитель: фирменная тёмная палитра, два динамика и неоновый дисплей.
amp = Image.new("RGBA", (64, 80), (0, 0, 0, 0))
d = ImageDraw.Draw(amp)
d.rectangle((20, 4, 44, 13), fill=INK)
d.rectangle((24, 6, 40, 12), fill="#6d536f")
d.rounded_rectangle((6, 10, 58, 70), radius=4, fill=INK)
d.rectangle((10, 14, 54, 66), fill="#49384f")
d.rectangle((12, 16, 52, 26), fill="#241c2d")
for x in (16, 24, 44, 50):
    d.ellipse((x - 2, 18, x + 2, 22), fill="#d7b45f")
d.rectangle((29, 17, 40, 23), fill="#79d7bd")
d.point((32, 20), fill=INK)
d.point((37, 20), fill=INK)
d.rectangle((12, 29, 52, 63), fill="#2b2334")
for y in range(31, 63, 3):
    d.line([(13, y), (51, y)], fill="#3c3146", width=1)
for cx, cy, radius in ((32, 47, 14), (32, 47, 9), (32, 47, 4)):
    d.ellipse((cx - radius, cy - radius, cx + radius, cy + radius), fill="#17131f" if radius != 9 else "#63445f", outline="#8b5d7c", width=1)
d.rectangle((10, 14, 12, 64), fill="#75607a")
d.rectangle((10, 68, 19, 74), fill=INK)
d.rectangle((45, 68, 54, 74), fill=INK)
d.rectangle((13, 73, 18, 77), fill="#5c4862")
d.rectangle((46, 73, 51, 77), fill="#5c4862")
d.rectangle((8, 28, 11, 34), fill="#ffd166")
d.rectangle((53, 28, 56, 34), fill="#ffd166")
save(amp, "amp.png")
print("NPC assets built: cat.png, amp.png")
