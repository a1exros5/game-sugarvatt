import type { SceneId } from "./content";

/** Lazily loads the unaltered, enlarged concept-art rooms. */
export class EnvironmentLibrary {
  private images = new Map<SceneId, HTMLImageElement>();

  private load(scene: SceneId): HTMLImageElement {
    const cached = this.images.get(scene);
    if (cached) return cached;
    const image = new Image();
    image.decoding = "async";
    image.src = `assets/environments/${scene}.webp`;
    this.images.set(scene, image);
    return image;
  }

  draw(ctx: CanvasRenderingContext2D, scene: SceneId, width: number, height: number): boolean {
    const image = this.load(scene);
    if (!image.complete || !image.naturalWidth) return false;
    ctx.drawImage(image, 0, 0, width, height);
    return true;
  }
}
