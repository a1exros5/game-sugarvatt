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


# Единый выход: сценическая дверь с неоновой рамой, а не старая геометрическая заглушка.
UI_OUT = ROOT / "public" / "assets" / "ui"
UI_OUT.mkdir(parents=True, exist_ok=True)

def make_exit(opened: bool) -> Image.Image:
    image = Image.new("RGBA", (64, 96), (0, 0, 0, 0))
    d = ImageDraw.Draw(image)
    frame = "#f06aa9" if opened else "#675269"
    light = "#ffd166" if opened else "#8a748c"
    inside = "#51234f" if opened else "#211a2a"
    d.rounded_rectangle((5, 7, 59, 92), radius=5, fill=INK)
    d.rectangle((9, 12, 55, 89), fill=frame)
    d.rectangle((13, 18, 51, 88), fill=inside)
    d.rectangle((9, 5, 55, 18), fill=INK)
    d.rectangle((12, 8, 52, 15), fill="#793e70" if opened else "#49384f")
    for x in range(15, 52, 9):
        d.rectangle((x, 10, x + 3, 13), fill=light)
    d.rectangle((13, 18, 16, 87), fill="#ff91c8" if opened else "#756079")
    d.rectangle((47, 19, 50, 87), fill="#a64483" if opened else "#4b3b51")
    if opened:
        d.polygon([(18, 23), (45, 23), (39, 73), (24, 73)], fill="#7d346f")
        d.polygon([(24, 28), (41, 28), (35, 66), (28, 66)], fill="#b64b91")
        d.rectangle((25, 43, 40, 48), fill=CREAM)
        d.polygon([(39, 37), (48, 45), (39, 54)], fill=CREAM)
        d.rectangle((17, 82, 48, 87), fill="#ffd166")
    else:
        for y in range(25, 81, 8):
            d.rectangle((17, y, 47, y + 2), fill="#30253a")
        d.rounded_rectangle((25, 43, 41, 61), radius=3, fill="#8a748c", outline=INK, width=2)
        d.arc((28, 35, 38, 49), 180, 360, fill="#b39aaf", width=3)
        d.ellipse((31, 49, 35, 54), fill=INK)
        d.rectangle((32, 53, 34, 57), fill=INK)
    d.rectangle((5, 88, 59, 93), fill=INK)
    d.rectangle((11, 88, 53, 90), fill=light)
    return image


for opened, filename in ((False, "exit-closed.png"), (True, "exit-open.png")):
    image = make_exit(opened)
    image.resize((image.width * 4, image.height * 4), Image.Resampling.NEAREST).save(UI_OUT / filename)
print("Exit assets built: exit-closed.png, exit-open.png")
