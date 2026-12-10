from pathlib import Path
from PIL import Image
import json

APP = Path(__file__).resolve().parents[1]
ROOT = APP.parent
OUT = APP / "public" / "assets"
REDESIGN = ROOT / "redesign-preview" / "generated"
UI = ROOT / "ui-preview" / "generated"
ENEMIES = ROOT / "enemy-preview" / "generated"

BACKGROUNDS = {
    "marinaRoom": "marina-room.png", "zhenyaRoom": "zhenya-room.png",
    "anyaRoom": "anya-room.png", "alisaRoom": "alisa-room.png",
    "courtyard": "courtyard.png", "rehearsal": "rehearsal.png", "underpass": "underpass.png",
    "music-shop": "music-shop.png", "workshop": "workshop.png", "night-street": "night-street.png",
    "cafe": "cafe.png", "theatre": "theatre.png", "park": "park.png",
    "repair-garage": "repair-garage.png", "parking": "parking.png", "bus-route": "bus-route.png",
}
BACKGROUNDS = {
    "musicShop": "music-shop.png", "nightStreet": "night-street.png",
    "repairGarage": "repair-garage.png", "busRoute": "bus-route.png",
    **{k: v for k, v in BACKGROUNDS.items() if k not in {"music-shop", "night-street", "repair-garage", "bus-route"}},
}
HERO_X = {
    "marina": [(0, 360), (360, 750), (750, 1110), (1110, 1536)],
    "zhenya": [(0, 390), (390, 750), (750, 1120), (1120, 1536)],
    "alisa": [(0, 360), (360, 710), (740, 1040), (1040, 1536)],
    "anya": [(0, 380), (400, 720), (760, 1030), (1060, 1536)],
}
HERO_Y = {"marina": (123, 865), "zhenya": (225, 775), "alisa": (210, 750), "anya": (180, 825)}
POSES = ["idle", "walk-left", "walk-right", "ability"]
KINDS = ["chaser", "patrol", "shooter", "blocker"]
ENEMY_CROPS = {
    "marina": [(0, 100, 370, 820), (365, 230, 790, 810), (780, 120, 1090, 810), (1070, 100, 1536, 830)],
    "zhenya": [(0, 150, 350, 850), (350, 120, 690, 850), (665, 120, 1090, 760), (1070, 130, 1536, 850)],
    "alisa": [(0, 260, 470, 840), (440, 90, 735, 840), (710, 90, 1110, 880), (1090, 70, 1536, 910)],
    "anya": [(0, 300, 320, 760), (270, 330, 710, 810), (650, 250, 1080, 800), (1040, 130, 1536, 830)],
}
BOSS_CROPS = {
    "marina": (20, 0, 700, 474), "zhenya": (720, 0, 1500, 480),
    "alisa": (20, 480, 730, 1024), "anya": (700, 480, 1536, 1024),
}
ITEM_NAMES = [
    "drumsticks", "metronome", "drum-key", "headphones", "guitar", "pick", "tuner", "cable",
    "microphone", "notebook", "water", "hairclip", "bass", "battery", "fuse", "bus-pass",
]
TASK_NAMES = [
    "cat-food", "kettle", "curtains", "guitar-case", "socket", "box", "boots", "mirror",
    "fridge", "router", "neon", "spotlight", "pad-off", "pad-on", "gear", "mic-stand",
]


def clean_alpha(image):
    image = image.convert("RGBA")
    alpha = image.getchannel("A").point(lambda a: 0 if a < 12 else a)
    image.putalpha(alpha)
    return image


def keep_largest_component(image):
    """Remove fragments of neighbouring bosses without touching connected details."""
    import numpy as np

    image = clean_alpha(image)
    pixels = np.array(image)
    opaque = pixels[:, :, 3] > 24
    seen = np.zeros(opaque.shape, dtype=bool)
    components = []
    for y, x in zip(*np.where(opaque)):
        if seen[y, x]:
            continue
        stack = [(int(y), int(x))]
        seen[y, x] = True
        component = []
        while stack:
            yy, xx = stack.pop()
            component.append((yy, xx))
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                ny, nx = yy + dy, xx + dx
                if 0 <= ny < opaque.shape[0] and 0 <= nx < opaque.shape[1] and opaque[ny, nx] and not seen[ny, nx]:
                    seen[ny, nx] = True
                    stack.append((ny, nx))
        components.append(component)
    if components:
        largest = max(components, key=len)
        keep = np.zeros(opaque.shape, dtype=bool)
        ys, xs = zip(*largest)
        keep[ys, xs] = True
        pixels[:, :, 3] = np.where(keep, pixels[:, :, 3], 0)
    return Image.fromarray(pixels, "RGBA")


def trim(image, padding=5):
    image = clean_alpha(image)
    mask = image.getchannel("A").point(lambda a: 255 if a > 24 else 0)
    box = mask.getbbox()
    if not box:
        return image
    left = max(0, box[0] - padding)
    top = max(0, box[1] - padding)
    right = min(image.width, box[2] + padding)
    bottom = min(image.height, box[3] + padding)
    return image.crop((left, top, right, bottom))


def save_sprite(image, path, height):
    image = trim(image)
    width = max(1, round(image.width * height / image.height))
    image = image.resize((width, height), Image.Resampling.LANCZOS)
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, optimize=True)


def main():
    for scene, filename in BACKGROUNDS.items():
        source = Image.open(REDESIGN / filename).convert("RGB")
        size = (960, 768) if scene.endswith("Room") else (960, 544)
        image = source.resize(size, Image.Resampling.LANCZOS)
        target = OUT / "environments" / f"{scene}.webp"
        target.parent.mkdir(parents=True, exist_ok=True)
        image.save(target, "WEBP", quality=91, method=6)

    for character, ranges in HERO_X.items():
        source = Image.open(REDESIGN / f"hero-{character}.png").convert("RGBA")
        y0, y1 = HERO_Y[character]
        for index, pose in enumerate(POSES):
            x0, x1 = ranges[index]
            sprite = source.crop((x0, y0, x1, y1))
            save_sprite(sprite, OUT / "heroes" / f"{character}-{pose}.png", 256)

    for character, boxes in ENEMY_CROPS.items():
        source = Image.open(ENEMIES / f"{character}-enemies.png").convert("RGBA")
        for kind, box in zip(KINDS, boxes):
            enemy = keep_largest_component(source.crop(box))
            save_sprite(enemy, OUT / "enemies" / f"{character}-{kind}.png", 224)

    boss_sheet = Image.open(REDESIGN / "boss-lineup.png").convert("RGBA")
    for character, box in BOSS_CROPS.items():
        boss = keep_largest_component(boss_sheet.crop(box))
        save_sprite(boss, OUT / "bosses" / f"{character}.png", 384)

    for source_name, names, folder in [(UI / "item-icons.png", ITEM_NAMES, "items"), (UI / "task-icons.png", TASK_NAMES, "tasks")]:
        sheet = Image.open(source_name).convert("RGBA")
        for index, name in enumerate(names):
            col, row = index % 4, index // 4
            sprite = sheet.crop((col * 384, row * 384, (col + 1) * 384, (row + 1) * 384))
            save_sprite(sprite, OUT / folder / f"{name}.png", 128)

    manifest = {
        "backgrounds": len(BACKGROUNDS), "heroFrames": len(HERO_X) * len(POSES),
        "enemies": len(HERO_X) * len(KINDS), "bosses": len(BOSS_CROPS),
        "itemIcons": len(ITEM_NAMES), "taskIcons": len(TASK_NAMES),
    }
    (OUT / "approved-manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(json.dumps(manifest, indent=2))


if __name__ == "__main__":
    main()
