from pathlib import Path
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/assets/environments"
CUTOUT_OUT = ROOT / "public/assets/cutouts"
OUT.mkdir(parents=True, exist_ok=True)
CUTOUT_OUT.mkdir(parents=True, exist_ok=True)
ROOMS = {
    "zhenyaRoom": "ref-1.png",
    "anyaRoom": "ref-2.png",
    "marinaRoom": "ref-3.png",
    "alisaRoom": "ref-4.png",
}

# Preserve the supplied art exactly; only high-quality enlargement and a restrained
# capture-sharpening pass are applied. Masters remain untouched for repeatable builds.
for scene, filename in ROOMS.items():
    source = Image.open(ROOT / "art-source" / filename).convert("RGB")
    enlarged = source.resize((2880, 2304), Image.Resampling.LANCZOS)
    enlarged = enlarged.filter(ImageFilter.UnsharpMask(radius=1.4, percent=80, threshold=3))
    enlarged.save(OUT / f"{scene}.webp", "WEBP", quality=98, method=6)

for master in sorted((ROOT / "art-source" / "cutouts").glob("*.png")):
    source = Image.open(master).convert("RGBA")
    alpha = source.getchannel("A").resize((source.width * 2, source.height * 2), Image.Resampling.LANCZOS)
    enlarged = source.convert("RGB").resize((source.width * 2, source.height * 2), Image.Resampling.LANCZOS)
    enlarged = enlarged.filter(ImageFilter.UnsharpMask(radius=1.1, percent=75, threshold=2))
    enlarged.putalpha(alpha)
    enlarged.save(CUTOUT_OUT / master.name, "PNG", optimize=True)

preview = Image.new("RGB", (960, 768), (20, 18, 22))
for index, scene in enumerate(ROOMS):
    image = Image.open(OUT / f"{scene}.webp").convert("RGB").resize((480, 384), Image.Resampling.LANCZOS)
    preview.paste(image, ((index % 2) * 480, (index // 2) * 384))
preview.save(ROOT.parent / "faithful-rooms-preview.jpg", quality=94)
print("Prepared four high-resolution rooms and 22 sharpened cutouts")
