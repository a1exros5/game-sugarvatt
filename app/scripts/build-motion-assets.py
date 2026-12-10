from pathlib import Path
from PIL import Image, ImageDraw

APP = Path(__file__).resolve().parents[1]
ASSETS = APP / "public" / "assets"
PREVIEW = APP.parent / "integration-work" / "motion-preview.png"


def stride_frames(source: Image.Image, hip_ratio=0.72, stride=10):
    """Two stable-upper-body steps; the head and shoulders never change perspective."""
    source = source.convert("RGBA")
    w, h = source.size
    hip = round(h * hip_ratio)
    frames = []
    for direction in (1, -1):
        frame = Image.new("RGBA", (w + stride * 2 + 4, h), (0, 0, 0, 0))
        frame.alpha_composite(source, (stride + 2, 0))
        # Remove the original legs, then alternate the two lower-body halves.
        ImageDraw.Draw(frame).rectangle((0, hip, frame.width, h), fill=(0, 0, 0, 0))
        for side in (0, 1):
            mask = Image.new("L", source.size, 0)
            if side == 0:
                polygon = [(0, hip), (w // 2 + 2, hip), (w // 2 - 5, h), (0, h)]
                dx = -stride * direction
            else:
                polygon = [(w // 2 - 2, hip), (w, hip), (w, h), (w // 2 + 5, h)]
                dx = stride * direction
            ImageDraw.Draw(mask).polygon(polygon, fill=255)
            legs = Image.new("RGBA", source.size, (0, 0, 0, 0))
            legs.paste(source, (0, 0), mask)
            dy = (2 if side == 0 else -1) * direction
            frame.alpha_composite(legs, (stride + 2 + dx, dy))
        frames.append(frame)
    return frames


def flight_frames(source: Image.Image):
    """Drone rotors and exhaust move independently instead of the whole sprite bobbing."""
    source = source.convert("RGBA")
    w, h = source.size
    frames = []
    for direction in (1, -1):
        frame = source.copy()
        for box, dx, dy in [
            ((0, 0, round(w * .28), round(h * .65)), 2 * direction, -3 * direction),
            ((round(w * .72), 0, w, round(h * .65)), -2 * direction, 3 * direction),
            ((round(w * .3), round(h * .78), round(w * .7), h), 0, 2 * direction),
        ]:
            part = source.crop(box)
            ImageDraw.Draw(frame).rectangle(box, fill=(0, 0, 0, 0))
            frame.alpha_composite(part, (box[0] + dx, box[1] + dy))
        frames.append(frame)
    return frames


hero_samples = []
for character in ("zhenya", "alisa", "anya"):
    source = Image.open(ASSETS / "heroes" / f"{character}-idle.png")
    frames = stride_frames(source, hip_ratio=.73 if character != "alisa" else .70, stride=10)
    for pose, frame in zip(("walk-left", "walk-right"), frames):
        frame.save(ASSETS / "heroes" / f"{character}-{pose}.png", optimize=True)
    hero_samples.append((character, [source, *frames]))

enemy_samples = []
for character in ("marina", "zhenya", "alisa", "anya"):
    for kind in ("chaser", "patrol", "shooter", "blocker"):
        source = Image.open(ASSETS / "enemies" / f"{character}-{kind}.png")
        if kind == "shooter":
            frames = flight_frames(source)
        else:
            ratio = .70 if kind == "chaser" else .76
            frames = stride_frames(source, hip_ratio=ratio, stride=7)
        for phase, frame in zip(("walk-a", "walk-b"), frames):
            frame.save(ASSETS / "enemies" / f"{character}-{kind}-{phase}.png", optimize=True)
        if character == "marina":
            enemy_samples.append((kind, [source, *frames]))

# A compact visual check with three frames per row: original and two motion phases.
cell_w, cell_h = 260, 280
rows = hero_samples + enemy_samples
sheet = Image.new("RGBA", (cell_w * 3, cell_h * len(rows)), (33, 24, 40, 255))
draw = ImageDraw.Draw(sheet)
for row, (name, images) in enumerate(rows):
    for col, image in enumerate(images):
        copy = image.copy()
        copy.thumbnail((240, 240), Image.Resampling.LANCZOS)
        x = col * cell_w + (cell_w - copy.width) // 2
        y = row * cell_h + 28 + (240 - copy.height) // 2
        sheet.alpha_composite(copy, (x, y))
    draw.text((8, row * cell_h + 8), name, fill="#fff0df")
PREVIEW.parent.mkdir(parents=True, exist_ok=True)
sheet.save(PREVIEW, optimize=True)
print(f"Motion assets built for 3 heroes and 16 enemies; preview {PREVIEW.stat().st_size} bytes")
