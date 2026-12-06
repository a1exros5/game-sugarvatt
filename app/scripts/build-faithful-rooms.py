from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/assets/environments"
OUT.mkdir(parents=True, exist_ok=True)
ROOMS = {
    "zhenyaRoom": "ref-1.png",
    "anyaRoom": "ref-2.png",
    "marinaRoom": "ref-3.png",
    "alisaRoom": "ref-4.png",
}

# Preserve each supplied room's composition, palette and props. The common game
# canvas introduces only a very small aspect correction, never new decoration.
for scene, filename in ROOMS.items():
    source = Image.open(ROOT / "art-source" / filename).convert("RGB")
    enlarged = source.resize((1920, 1536), Image.Resampling.LANCZOS)
    enlarged.save(OUT / f"{scene}.webp", "WEBP", quality=96, method=6)

preview = Image.new("RGB", (960, 768), (20, 18, 22))
for index, scene in enumerate(ROOMS):
    image = Image.open(OUT / f"{scene}.webp").convert("RGB").resize((480, 384), Image.Resampling.LANCZOS)
    preview.paste(image, ((index % 2) * 480, (index // 2) * 384))
preview.save(ROOT.parent / "faithful-rooms-preview.jpg", quality=94)
print("Restored four reference-faithful room backgrounds")
