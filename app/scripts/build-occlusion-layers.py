from pathlib import Path
from PIL import Image, ImageDraw

APP = Path(__file__).resolve().parents[1]
SOURCE = APP.parent / "redesign-preview" / "generated" / "zhenya-room.png"
TARGET = APP / "public" / "assets" / "environments" / "zhenyaRoom-foreground.png"

# Silhouette of the television and its cabinet in the original 1536 × 1216 artwork.
# The floor remains transparent, so only the tall object occludes actors behind it.
OUTLINE = [
    (1218, 512), (1428, 672), (1428, 790), (1485, 845),
    (1485, 970), (1380, 1035), (1128, 835), (1128, 694), (1218, 648),
]

source = Image.open(SOURCE).convert("RGBA")
mask = Image.new("L", source.size, 0)
ImageDraw.Draw(mask).polygon(OUTLINE, fill=255)
source.putalpha(mask)
layer = source.resize((960, 768), Image.Resampling.LANCZOS)
TARGET.parent.mkdir(parents=True, exist_ok=True)
layer.save(TARGET, optimize=True)
print(f"{TARGET.name}: {layer.size}, {TARGET.stat().st_size} bytes")
