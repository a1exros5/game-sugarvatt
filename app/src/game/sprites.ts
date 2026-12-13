import { CHARACTERS, type CharacterId } from "./content";

const HERO_POSES = [
  "idle",
  "walk-ready", "walk-shift-a", "walk-right", "walk-shift-b", "walk-left",
  "walk-down-ready", "walk-down-shift-a", "walk-down", "walk-down-shift-b", "walk-down-alt",
  "walk-up", "walk-up-alt",
  "ability",
] as const;

export type HeroPose = (typeof HERO_POSES)[number];

/** Shared lazy image cache for the approved production artwork. */
export class SpriteLibrary {
  private images = new Map<string, HTMLImageElement>();

  get(path: string): HTMLImageElement {
    const cached = this.images.get(path);
    if (cached) return cached;
    const image = new Image();
    image.decoding = "async";
    image.src = path;
    this.images.set(path, image);
    return image;
  }

  preloadHeroes(onLoad: () => void): void {
    for (const character of CHARACTERS) {
      for (const pose of HERO_POSES) {
        const image = this.get(this.heroPath(character.id, pose));
        if (image.complete && image.naturalWidth) onLoad();
        else image.addEventListener("load", onLoad, { once: true });
      }
    }
  }

  heroPath(id: CharacterId, pose: HeroPose): string {
    return `assets/heroes/${id}-${pose}.png`;
  }

  draw(
    ctx: CanvasRenderingContext2D,
    path: string,
    x: number,
    feetY: number,
    height: number,
    flip = false,
    rotation = 0,
    scaleY = 1,
    alpha = 1,
  ): boolean {
    const image = this.get(path);
    if (!image.complete || !image.naturalWidth) return false;
    const width = height * image.naturalWidth / image.naturalHeight;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.globalAlpha = alpha;
    ctx.translate(Math.round(x), Math.round(feetY));
    if (flip) ctx.scale(-1, 1);
    if (rotation) ctx.rotate(rotation);
    if (scaleY !== 1) ctx.scale(1, scaleY);
    ctx.fillStyle = "rgba(20,12,22,.28)";
    ctx.beginPath();
    ctx.ellipse(0, 1, Math.max(5, width * 0.25), 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(image, Math.round(-width / 2), Math.round(-height), Math.round(width), Math.round(height));
    ctx.restore();
    return true;
  }

  drawIcon(ctx: CanvasRenderingContext2D, path: string, x: number, y: number, size: number, alpha = 1): boolean {
    const image = this.get(path);
    if (!image.complete || !image.naturalWidth) return false;
    const scale = Math.min(size / image.naturalWidth, size / image.naturalHeight);
    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.globalAlpha = alpha;
    ctx.drawImage(image, Math.round(x - width / 2), Math.round(y - height / 2), Math.round(width), Math.round(height));
    ctx.restore();
    return true;
  }
}
