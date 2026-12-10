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


# Отдельные люди-NPC: ни один силуэт не повторяет playable-персонажей.
def person(name, skin, hair, jacket, shirt, pants, style):
    image = Image.new("RGBA", (64, 80), (0, 0, 0, 0))
    p = ImageDraw.Draw(image)

    if style == "musician":
        p.rounded_rectangle((43, 28, 57, 66), radius=5, fill=INK)
        p.rounded_rectangle((46, 31, 54, 63), radius=3, fill="#76516e")
        p.line([(50, 33), (54, 10)], fill=INK, width=5)
        p.line([(50, 31), (54, 11)], fill="#b78c63", width=2)
        p.rectangle((52, 8, 57, 14), fill=INK)

    # Обувь, ноги и корпус собраны крупными пиксельными массами.
    p.rectangle((17, 68, 29, 75), fill=INK)
    p.rectangle((36, 68, 48, 75), fill=INK)
    p.rectangle((18, 73, 30, 77), fill="#17121e")
    p.rectangle((35, 73, 47, 77), fill="#17121e")
    p.rectangle((20, 56, 29, 70), fill=pants, outline=INK, width=2)
    p.rectangle((36, 56, 45, 70), fill=pants, outline=INK, width=2)
    p.polygon([(20, 36), (28, 33), (38, 33), (46, 37), (49, 59), (15, 59)], fill=INK)
    p.polygon([(22, 38), (29, 36), (37, 36), (44, 39), (46, 56), (18, 56)], fill=jacket)
    p.polygon([(28, 36), (37, 36), (39, 54), (26, 54)], fill=shirt)
    p.line([(32, 38), (32, 55)], fill=INK, width=1)
    p.rectangle((18, 55, 46, 60), fill=INK)
    p.rectangle((29, 56, 35, 59), fill="#d7b45f")

    # Руки и ладони.
    p.polygon([(21, 38), (16, 39), (11, 56), (16, 59), (23, 44)], fill=INK)
    p.polygon([(43, 38), (48, 39), (53, 56), (48, 59), (41, 44)], fill=INK)
    p.line([(19, 42), (15, 54)], fill=jacket, width=5)
    p.line([(45, 42), (49, 54)], fill=jacket, width=5)
    p.rectangle((11, 54, 17, 61), fill=skin, outline=INK, width=2)
    p.rectangle((47, 54, 53, 61), fill=skin, outline=INK, width=2)

    # Голова, уши и шея.
    p.rectangle((27, 31, 38, 39), fill=skin, outline=INK, width=2)
    p.rectangle((16, 21, 21, 29), fill=skin, outline=INK, width=2)
    p.rectangle((44, 21, 49, 29), fill=skin, outline=INK, width=2)
    p.rounded_rectangle((18, 9, 47, 36), radius=7, fill=skin, outline=INK, width=3)
    p.rectangle((22, 28, 25, 30), fill="#d88d76")
    p.rectangle((40, 28, 43, 30), fill="#d88d76")

    if style == "musician":
        p.polygon([(18, 18), (20, 8), (27, 4), (41, 5), (47, 11), (46, 20), (41, 15), (25, 14), (23, 25)], fill=hair)
        p.rounded_rectangle((17, 4, 47, 15), radius=5, fill="#5b4275", outline=INK, width=2)
        p.rectangle((19, 12, 47, 17), fill="#8c6aa4", outline=INK, width=2)
        p.rectangle((35, 7, 39, 10), fill=PINK)
    elif style == "technician":
        p.polygon([(18, 18), (20, 10), (26, 7), (40, 7), (46, 12), (47, 23), (43, 19), (40, 12), (25, 12), (22, 23)], fill=hair)
        p.rectangle((23, 8, 41, 12), fill=skin)
        p.polygon([(21, 28), (26, 31), (32, 34), (39, 31), (44, 27), (41, 36), (34, 40), (25, 36)], fill=hair)
        p.rectangle((27, 32, 38, 35), fill="#c4b7ad")
    elif style in ("neighbor", "brother"):
        p.polygon([(17, 19), (18, 9), (23, 10), (24, 4), (30, 7), (35, 3), (39, 7), (45, 6), (48, 15), (45, 27), (41, 18), (36, 14), (30, 17), (24, 14), (22, 29)], fill=hair)
        p.rectangle((18, 24, 22, 35), fill=hair)
    elif style == "seller":
        p.polygon([(19, 16), (23, 8), (42, 8), (47, 16), (44, 20), (21, 19)], fill=hair)
        p.polygon([(19, 7), (26, 3), (43, 5), (47, 12), (18, 12)], fill="#74374f", outline=INK)
        p.rectangle((17, 11, 49, 15), fill="#a95670", outline=INK, width=2)
        p.rectangle((21, 39, 44, 56), fill="#74374f")
        p.rectangle((35, 42, 42, 46), fill=CREAM)
        p.point((37, 44), fill=PINK)
    elif style == "guard":
        p.polygon([(18, 15), (22, 8), (43, 8), (47, 15), (44, 22), (21, 21)], fill=hair)
        p.polygon([(18, 7), (25, 3), (42, 3), (48, 9), (45, 14), (20, 14)], fill="#273d59", outline=INK)
        p.rectangle((16, 12, 50, 16), fill="#3f5c78", outline=INK, width=2)
        p.rectangle((29, 6, 36, 10), fill="#ffd166")
        p.rectangle((20, 43, 25, 49), fill="#ffd166", outline=INK, width=1)
        p.rectangle((21, 54, 44, 58), fill="#172638")
    elif style == "driver":
        p.polygon([(18, 17), (22, 9), (43, 9), (47, 17), (44, 22), (21, 21)], fill=hair)
        p.polygon([(17, 9), (23, 4), (41, 4), (48, 10), (43, 14), (20, 14)], fill="#59616b", outline=INK)
        p.rectangle((18, 12, 47, 15), fill="#7d8790", outline=INK, width=1)
        p.polygon([(24, 36), (32, 42), (41, 36), (39, 47), (33, 43), (27, 49)], fill="#9a4c58")
        p.rectangle((25, 28, 31, 31), fill=hair)
        p.rectangle((35, 28, 41, 31), fill=hair)

    # Лицо: выражение и очки различаются по профессии.
    if style == "guard":
        p.rectangle((21, 20, 30, 26), fill=INK)
        p.rectangle((36, 20, 45, 26), fill=INK)
        p.rectangle((30, 22, 36, 24), fill=INK)
        p.line([(23, 21), (27, 21)], fill="#7894a8", width=1)
        p.line([(38, 21), (42, 21)], fill="#7894a8", width=1)
    else:
        p.rectangle((23, 20, 27, 25), fill=INK)
        p.rectangle((38, 20, 42, 25), fill=INK)
        p.point((24, 20), fill=CREAM)
        p.point((39, 20), fill=CREAM)
        p.line([(22, 18), (27, 17)], fill=hair, width=2)
        p.line([(38, 17), (43, 18)], fill=hair, width=2)
    p.rectangle((32, 25, 34, 29), fill="#b86f62")
    if style == "technician":
        p.line([(29, 31), (36, 31)], fill=INK, width=1)
    elif style == "driver":
        p.line([(29, 33), (36, 33)], fill=INK, width=1)
    else:
        p.line([(29, 30), (33, 32), (38, 29)], fill=INK, width=1)

    if style == "musician":
        p.rectangle((20, 42, 24, 47), fill="#ffd166")
        p.line([(39, 38), (42, 53)], fill="#d5a8c5", width=2)
    elif style == "technician":
        p.rectangle((20, 40, 25, 52), fill="#d78145")
        p.rectangle((40, 40, 45, 52), fill="#d78145")
        p.arc((23, 34, 43, 47), 0, 180, fill="#79d7bd", width=3)
        p.line([(51, 55), (56, 40)], fill=INK, width=5)
        p.line([(51, 55), (56, 40)], fill="#a9b2b3", width=2)
        p.rectangle((53, 36, 59, 42), outline=INK, width=2)
    elif style in ("neighbor", "brother"):
        for y in (42, 48):
            p.line([(27, y), (38, y)], fill="#d9c99d", width=2)
        if style == "neighbor":
            p.rectangle((49, 49, 57, 58), fill="#d9c99d", outline=INK, width=2)
            p.rectangle((56, 51, 60, 56), outline=INK, width=2)
            p.line([(52, 46), (52, 42)], fill=CREAM, width=1)
        else:
            p.polygon([(47, 49), (57, 47), (60, 53), (50, 56)], fill=INK)
            p.polygon([(48, 49), (57, 48), (59, 50), (49, 52)], fill="#f2cf82")
            p.line([(50, 52), (58, 51)], fill="#82a86b", width=2)
            p.line([(51, 54), (58, 53)], fill="#d98359", width=1)
    elif style == "driver":
        p.ellipse((48, 56, 54, 62), outline="#d7b45f", width=2)
        p.line([(53, 59), (58, 64)], fill="#d7b45f", width=2)
        p.rectangle((57, 62, 60, 65), fill="#d7b45f")

    save(image, f"{name}.png")
    return image


people = [
    person("musician", "#d99a78", "#29354a", "#3f8d86", "#f0a2bc", "#303448", "musician"),
    person("technician", "#c98d6d", "#72645f", "#ba673c", "#3c4650", "#34343d", "technician"),
    person("neighbor", "#e1ad88", "#70452f", "#66744c", "#77635b", "#4d3d3b", "neighbor"),
    person("brother", "#e6b08c", "#4c342d", "#7b4f68", "#526b67", "#3d3b4d", "brother"),
    person("seller", "#b9785f", "#302631", "#e2d2b6", "#f1e2c8", "#463642", "seller"),
    person("guard", "#9c684f", "#241f29", "#304a68", "#263c57", "#243348", "guard"),
    person("driver", "#d4a07b", "#5a4438", "#526577", "#9a4c58", "#343b48", "driver"),
]
lineup = Image.new("RGBA", (64 * len(people), 80), (32, 23, 39, 255))
for index, sprite in enumerate(people):
    lineup.alpha_composite(sprite, (index * 64, 0))
preview = ROOT.parent / "integration-work" / "npc-lineup.png"
preview.parent.mkdir(parents=True, exist_ok=True)
lineup.resize((lineup.width * 4, lineup.height * 4), Image.Resampling.NEAREST).save(preview)

# Иконка задания «Покормить брата»: тарелка, сэндвич и стакан молока.
food = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
f = ImageDraw.Draw(food)
f.ellipse((2, 19, 25, 29), fill=INK)
f.ellipse((4, 20, 23, 27), fill="#d9c9c2")
f.ellipse((7, 21, 21, 25), fill="#8d6c72")
f.polygon([(5, 9), (19, 5), (24, 13), (10, 18)], fill=INK)
f.polygon([(6, 9), (19, 6), (23, 9), (9, 13)], fill="#f2cf82")
f.polygon([(9, 13), (23, 10), (23, 13), (10, 16)], fill="#82a86b")
f.line([(11, 16), (22, 14)], fill="#d98359", width=2)
f.polygon([(8, 15), (23, 12), (22, 16), (10, 19)], fill="#e8bd7d")
f.rectangle((23, 15, 30, 27), fill=INK)
f.rectangle((24, 16, 29, 25), fill="#e8f0e8")
f.rectangle((25, 13, 29, 17), fill="#f06aa9")
food.resize((128, 128), Image.Resampling.NEAREST).save(ROOT / "public" / "assets" / "tasks" / "brother-food.png")
print("NPC assets built: brother, cat, amp, musician, technician, neighbor, seller, guard, driver")
