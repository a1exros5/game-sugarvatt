import type { SceneId } from "./content";
import type { Rect } from "./types";

/** Lazily loads the user's enlarged concept art and transparent furniture masters. */
export class EnvironmentLibrary {
  private images = new Map<string, HTMLImageElement>();

  private load(key: string, path: string): HTMLImageElement {
    const cached = this.images.get(key);
    if (cached) return cached;
    const image = new Image();
    image.decoding = "async";
    image.src = path;
    this.images.set(key, image);
    return image;
  }

  preload(scene: SceneId): void {
    this.load(`room:${scene}`, `assets/environments/${scene}.webp`);
    if (scene === "zhenyaRoom") this.load(`foreground:${scene}`, `assets/environments/${scene}-foreground.png`);
  }

  private prepare(ctx: CanvasRenderingContext2D): void {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
  }

  draw(ctx: CanvasRenderingContext2D, scene: SceneId, width: number, height: number): boolean {
    const image = this.load(`room:${scene}`, `assets/environments/${scene}.webp`);
    if (!image.complete || !image.naturalWidth) return false;
    ctx.save();
    this.prepare(ctx);
    ctx.drawImage(image, 0, 0, width, height);
    ctx.restore();
    return true;
  }

  /** Tall furniture occludes actors standing behind its floor-level collision footprint. */
  drawForeground(ctx: CanvasRenderingContext2D, scene: SceneId, width: number, height: number): void {
    if (scene !== "zhenyaRoom") return;
    const image = this.load(`foreground:${scene}`, `assets/environments/${scene}-foreground.png`);
    if (!image.complete || !image.naturalWidth) return;
    ctx.save();
    this.prepare(ctx);
    ctx.drawImage(image, 0, 0, width, height);
    ctx.restore();
  }

  drawCutout(ctx: CanvasRenderingContext2D, name: string, rect: Rect): boolean {
    const image = this.load(`cutout:${name}`, `assets/cutouts/${name}.png`);
    if (!image.complete || !image.naturalWidth) return false;
    const scale = Math.min(rect.w / image.naturalWidth, rect.h / image.naturalHeight);
    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;
    ctx.save();
    this.prepare(ctx);
    ctx.shadowColor = "rgba(20, 12, 24, .28)";
    ctx.shadowBlur = 5;
    ctx.shadowOffsetY = 3;
    ctx.drawImage(image, rect.x + (rect.w - width) / 2, rect.y + rect.h - height, width, height);
    ctx.restore();
    return true;
  }
}
