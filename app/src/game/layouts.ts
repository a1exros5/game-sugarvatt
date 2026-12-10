import type { EnemyKind, Rect, Vec2 } from "./types";

export interface LayoutEnemy extends Vec2 { kind: EnemyKind }
export interface LevelLayout {
  width: number;
  height: number;
  spawn: Vec2;
  npc: Vec2;
  exit: Rect;
  obstacles: Rect[];
  items: Vec2[];
  notes: Vec2[];
  tasks: Vec2[];
  enemies: LayoutEnemy[];
  pads?: Vec2[];
  boss?: Vec2;
}

const EXIT: Rect = { x: 902, y: 238, w: 34, h: 68 };

/**
 * Every gameplay position is deliberately placed. The four home scenes use
 * collision shapes measured against the original concept-art images.
 */
export const LEVEL_LAYOUTS: Record<string, LevelLayout> = {
  m1: {
    width: 960, height: 768, spawn: { x: 640, y: 570 }, npc: { x: 190, y: 330 },
    exit: { x: 450, y: 700, w: 34, h: 68 },
    obstacles: [
      { x: 24, y: 24, w: 912, h: 206, kind: "wall" },
      { x: 272, y: 119, w: 300, h: 203, kind: "cutout:marina-bed" },
      { x: 230, y: 406, w: 356, h: 266, kind: "cutout:marina-desk" },
      { x: 716, y: 189, w: 210, h: 287, kind: "cutout:marina-drums" },
      { x: 35, y: 56, w: 175, h: 238, kind: "cutout:marina-bookcase" },
      { x: 21, y: 350, w: 126, h: 371, kind: "cutout:anya-wallunit" },
      { x: 824, y: 490, w: 91, h: 210, kind: "cutout:marina-dresser" },
    ],
    items: [{ x: 640, y: 385 }, { x: 790, y: 510 }, { x: 330, y: 715 }],
    notes: [{ x: 650, y: 705 }, { x: 175, y: 670 }, { x: 680, y: 490 }],
    tasks: [{ x: 190, y: 390 }, { x: 765, y: 510 }, { x: 640, y: 260 }],
    enemies: [{ x: 900, y: 725, kind: "chaser" }, { x: 770, y: 720, kind: "patrol" }],
  },
  m2: {
    width: 960, height: 544, spawn: { x: 80, y: 270 }, npc: { x: 180, y: 120 }, exit: EXIT,
    obstacles: [
      { x: 330, y: 42, w: 300, h: 72, kind: "stage" },
      { x: 55, y: 48, w: 80, h: 80, kind: "tree" }, { x: 830, y: 48, w: 80, h: 80, kind: "tree" },
      { x: 55, y: 390, w: 80, h: 80, kind: "tree" }, { x: 830, y: 390, w: 80, h: 80, kind: "tree" },
      { x: 190, y: 205, w: 100, h: 32, kind: "bench" }, { x: 670, y: 205, w: 100, h: 32, kind: "bench" },
      { x: 400, y: 410, w: 160, h: 32, kind: "bench" },
    ],
    items: [{ x: 280, y: 145 }, { x: 680, y: 145 }, { x: 480, y: 370 }],
    notes: [{ x: 100, y: 300 }, { x: 850, y: 270 }, { x: 300, y: 460 }],
    tasks: [{ x: 360, y: 150 }, { x: 600, y: 150 }, { x: 480, y: 350 }],
    enemies: [{ x: 340, y: 300, kind: "patrol" }, { x: 620, y: 320, kind: "shooter" }, { x: 780, y: 390, kind: "chaser" }],
  },
  m3: {
    width: 960, height: 544, spawn: { x: 80, y: 270 }, npc: { x: 90, y: 170 }, exit: EXIT,
    obstacles: [
      { x: 390, y: 35, w: 180, h: 120, kind: "cutout:marina-drums" },
      { x: 310, y: 48, w: 58, h: 78, kind: "speaker" }, { x: 590, y: 48, w: 58, h: 78, kind: "speaker" },
      { x: 120, y: 410, w: 150, h: 70, kind: "speaker" }, { x: 740, y: 420, w: 80, h: 60, kind: "speaker" },
    ],
    items: [{ x: 290, y: 180 }, { x: 290, y: 370 }, { x: 820, y: 360 }],
    notes: [{ x: 180, y: 290 }, { x: 540, y: 480 }, { x: 840, y: 90 }],
    tasks: [],
    enemies: [{ x: 350, y: 300, kind: "chaser" }, { x: 750, y: 350, kind: "patrol" }, { x: 770, y: 100, kind: "shooter" }],
    pads: [{ x: 400, y: 190 }, { x: 480, y: 390 }, { x: 760, y: 170 }], boss: { x: 650, y: 260 },
  },
  m4: {
    width: 960, height: 544, spawn: { x: 80, y: 280 }, npc: { x: 105, y: 180 }, exit: EXIT,
    obstacles: [
      { x: 24, y: 24, w: 912, h: 76, kind: "wall" }, { x: 24, y: 468, w: 912, h: 52, kind: "wall" },
      { x: 250, y: 100, w: 44, h: 100, kind: "column" }, { x: 250, y: 344, w: 44, h: 124, kind: "column" },
      { x: 650, y: 100, w: 44, h: 110, kind: "column" }, { x: 650, y: 350, w: 44, h: 118, kind: "column" },
    ],
    items: [{ x: 350, y: 170 }, { x: 540, y: 360 }, { x: 800, y: 280 }],
    notes: [{ x: 160, y: 400 }, { x: 480, y: 140 }, { x: 800, y: 410 }], tasks: [],
    enemies: [{ x: 380, y: 280, kind: "chaser" }, { x: 580, y: 190, kind: "shooter" }, { x: 760, y: 380, kind: "patrol" }, { x: 850, y: 170, kind: "blocker" }],
  },
  z1: {
    width: 960, height: 768, spawn: { x: 180, y: 520 }, npc: { x: 160, y: 400 },
    exit: { x: 22, y: 570, w: 110, h: 165 },
    obstacles: [
      { x: 24, y: 24, w: 912, h: 245, kind: "wall" },
      { x: 307, y: 198, w: 344, h: 225, kind: "cutout:zhenya-bed" },
      { x: 273, y: 460, w: 412, h: 240, kind: "cutout:zhenya-desk" },
      { x: 709, y: 349, w: 225, h: 334, kind: "cutout:zhenya-tv" },
      { x: 60, y: 204, w: 231, h: 126, kind: "cutout:anya-guitar-amp" },
      { x: 210, y: 355, w: 46, h: 64, kind: "crate" },
    ],
    items: [{ x: 110, y: 370 }, { x: 680, y: 450 }, { x: 735, y: 710 }],
    notes: [{ x: 280, y: 390 }, { x: 700, y: 710 }, { x: 900, y: 315 }],
    tasks: [{ x: 320, y: 445 }, { x: 680, y: 300 }, { x: 720, y: 710 }],
    enemies: [{ x: 850, y: 300, kind: "shooter" }, { x: 130, y: 700, kind: "chaser" }],
  },
  z2: {
    width: 960, height: 544, spawn: { x: 80, y: 450 }, npc: { x: 105, y: 105 }, exit: EXIT,
    obstacles: [
      { x: 220, y: 60, w: 190, h: 54, kind: "shelf" }, { x: 520, y: 60, w: 190, h: 54, kind: "shelf" },
      { x: 650, y: 360, w: 220, h: 70, kind: "counter" },
      { x: 55, y: 190, w: 120, h: 80, kind: "cutout:guitar-black" },
      { x: 760, y: 170, w: 120, h: 80, kind: "cutout:guitar-white" },
      { x: 340, y: 230, w: 220, h: 58, kind: "shelf" },
    ],
    items: [{ x: 210, y: 170 }, { x: 590, y: 170 }, { x: 700, y: 300 }],
    notes: [{ x: 100, y: 350 }, { x: 300, y: 400 }, { x: 880, y: 300 }],
    tasks: [{ x: 480, y: 160 }, { x: 610, y: 385 }, { x: 840, y: 460 }],
    enemies: [{ x: 290, y: 340, kind: "patrol" }, { x: 610, y: 300, kind: "shooter" }, { x: 820, y: 140, kind: "blocker" }],
  },
  z3: {
    width: 960, height: 544, spawn: { x: 80, y: 270 }, npc: { x: 100, y: 100 }, exit: EXIT,
    obstacles: [
      { x: 200, y: 55, w: 250, h: 76, kind: "workbench" }, { x: 550, y: 55, w: 260, h: 76, kind: "workbench" },
      { x: 110, y: 400, w: 220, h: 70, kind: "workbench" }, { x: 700, y: 390, w: 170, h: 70, kind: "workbench" },
      { x: 260, y: 225, w: 85, h: 100, kind: "crate" },
    ],
    items: [{ x: 190, y: 190 }, { x: 530, y: 340 }, { x: 850, y: 340 }],
    notes: [{ x: 110, y: 350 }, { x: 500, y: 90 }, { x: 890, y: 480 }], tasks: [],
    enemies: [{ x: 400, y: 290, kind: "chaser" }, { x: 780, y: 320, kind: "shooter" }, { x: 600, y: 180, kind: "blocker" }],
    pads: [{ x: 430, y: 175 }, { x: 460, y: 400 }, { x: 820, y: 220 }], boss: { x: 650, y: 270 },
  },
  z4: {
    width: 960, height: 544, spawn: { x: 75, y: 270 }, npc: { x: 110, y: 120 }, exit: EXIT,
    obstacles: [
      { x: 24, y: 24, w: 250, h: 80, kind: "facade" }, { x: 340, y: 24, w: 260, h: 80, kind: "facade" }, { x: 680, y: 24, w: 256, h: 80, kind: "facade" },
      { x: 180, y: 370, w: 160, h: 70, kind: "car" }, { x: 610, y: 365, w: 170, h: 75, kind: "car" },
    ],
    items: [{ x: 290, y: 170 }, { x: 520, y: 300 }, { x: 820, y: 300 }],
    notes: [{ x: 120, y: 460 }, { x: 450, y: 420 }, { x: 880, y: 170 }],
    tasks: [{ x: 330, y: 150 }, { x: 610, y: 150 }, { x: 850, y: 220 }],
    enemies: [{ x: 250, y: 300, kind: "chaser" }, { x: 500, y: 210, kind: "shooter" }, { x: 780, y: 290, kind: "patrol" }, { x: 420, y: 460, kind: "blocker" }],
  },
  a1: {
    width: 960, height: 768, spawn: { x: 370, y: 460 }, npc: { x: 390, y: 430 },
    exit: { x: 315, y: 700, w: 34, h: 68 },
    obstacles: [
      { x: 24, y: 24, w: 912, h: 266, kind: "wall" },
      { x: 44, y: 41, w: 399, h: 247, kind: "cutout:alisa-wardrobe" },
      { x: 489, y: 138, w: 261, h: 261, kind: "cutout:alisa-piano" },
      { x: 58, y: 327, w: 218, h: 319, kind: "cutout:alisa-bed" },
      { x: 719, y: 465, w: 211, h: 240, kind: "cutout:alisa-vanity" },
    ],
    items: [{ x: 330, y: 350 }, { x: 630, y: 440 }, { x: 650, y: 680 }],
    notes: [{ x: 340, y: 690 }, { x: 820, y: 400 }, { x: 460, y: 570 }],
    tasks: [{ x: 320, y: 620 }, { x: 320, y: 670 }, { x: 680, y: 450 }],
    enemies: [{ x: 500, y: 500, kind: "patrol" }, { x: 850, y: 340, kind: "shooter" }],
  },
  a2: {
    width: 960, height: 544, spawn: { x: 80, y: 430 }, npc: { x: 105, y: 100 }, exit: EXIT,
    obstacles: [
      { x: 280, y: 55, w: 480, h: 70, kind: "counter" },
      { x: 220, y: 220, w: 100, h: 72, kind: "table" }, { x: 450, y: 200, w: 100, h: 72, kind: "table" },
      { x: 680, y: 220, w: 100, h: 72, kind: "table" }, { x: 380, y: 380, w: 100, h: 72, kind: "table" },
    ],
    items: [{ x: 190, y: 160 }, { x: 420, y: 320 }, { x: 620, y: 340 }, { x: 840, y: 420 }],
    notes: [{ x: 120, y: 300 }, { x: 840, y: 150 }, { x: 600, y: 470 }], tasks: [],
    enemies: [{ x: 350, y: 160, kind: "patrol" }, { x: 590, y: 180, kind: "shooter" }, { x: 800, y: 350, kind: "chaser" }, { x: 250, y: 470, kind: "blocker" }],
  },
  a3: {
    width: 960, height: 544, spawn: { x: 80, y: 270 }, npc: { x: 100, y: 110 }, exit: EXIT,
    obstacles: [
      { x: 250, y: 24, w: 550, h: 70, kind: "stage" },
      { x: 90, y: 350, w: 170, h: 140, kind: "cutout:alisa-piano" },
      { x: 290, y: 390, w: 65, h: 80, kind: "speaker" }, { x: 800, y: 390, w: 65, h: 80, kind: "speaker" },
    ],
    items: [{ x: 240, y: 180 }, { x: 500, y: 330 }, { x: 850, y: 320 }],
    notes: [{ x: 150, y: 230 }, { x: 480, y: 120 }, { x: 850, y: 490 }], tasks: [],
    enemies: [{ x: 360, y: 280, kind: "chaser" }, { x: 760, y: 320, kind: "patrol" }, { x: 720, y: 120, kind: "shooter" }],
    pads: [{ x: 350, y: 170 }, { x: 480, y: 430 }, { x: 800, y: 180 }], boss: { x: 620, y: 260 },
  },
  a4: {
    width: 960, height: 544, spawn: { x: 75, y: 270 }, npc: { x: 180, y: 115 }, exit: EXIT,
    obstacles: [
      { x: 400, y: 185, w: 160, h: 150, kind: "fountain" },
      { x: 55, y: 45, w: 80, h: 80, kind: "tree" }, { x: 825, y: 45, w: 80, h: 80, kind: "tree" },
      { x: 55, y: 400, w: 80, h: 80, kind: "tree" }, { x: 825, y: 400, w: 80, h: 80, kind: "tree" },
      { x: 210, y: 390, w: 130, h: 34, kind: "bench" }, { x: 650, y: 390, w: 130, h: 34, kind: "bench" },
    ],
    items: [{ x: 280, y: 150 }, { x: 670, y: 160 }, { x: 300, y: 300 }, { x: 700, y: 300 }],
    notes: [{ x: 180, y: 480 }, { x: 480, y: 420 }, { x: 850, y: 250 }],
    tasks: [{ x: 350, y: 250 }, { x: 610, y: 250 }, { x: 820, y: 340 }],
    enemies: [{ x: 260, y: 240, kind: "chaser" }, { x: 690, y: 250, kind: "shooter" }, { x: 500, y: 400, kind: "patrol" }, { x: 780, y: 470, kind: "blocker" }],
  },
  n1: {
    width: 960, height: 768, spawn: { x: 370, y: 430 }, npc: { x: 340, y: 400 },
    exit: { x: 450, y: 700, w: 34, h: 68 },
    obstacles: [
      { x: 24, y: 24, w: 912, h: 196, kind: "wall" },
      { x: 251, y: 36, w: 506, h: 256, kind: "cutout:anya-wallunit" },
      { x: 727, y: 349, w: 205, h: 335, kind: "cutout:anya-guitar-amp" },
      { x: 656, y: 534, w: 78, h: 142, kind: "cutout:anya-plant" },
      { x: 100, y: 135, w: 107, h: 157, kind: "cutout:anya-fridge" },
      { x: 763, y: 78, w: 164, h: 206, kind: "cutout:anya-bed" },
    ],
    items: [{ x: 585, y: 355 }, { x: 620, y: 700 }, { x: 850, y: 710 }, { x: 260, y: 335 }],
    notes: [{ x: 70, y: 340 }, { x: 540, y: 500 }, { x: 890, y: 320 }],
    tasks: [{ x: 225, y: 245 }, { x: 650, y: 315 }, { x: 680, y: 460 }],
    enemies: [{ x: 600, y: 400, kind: "chaser" }, { x: 250, y: 650, kind: "blocker" }],
  },
  n2: {
    width: 960, height: 544, spawn: { x: 75, y: 270 }, npc: { x: 105, y: 105 }, exit: EXIT,
    obstacles: [
      { x: 200, y: 50, w: 250, h: 75, kind: "workbench" }, { x: 570, y: 50, w: 250, h: 75, kind: "workbench" },
      { x: 100, y: 420, w: 210, h: 55, kind: "workbench" },
      { x: 350, y: 225, w: 64, h: 64, kind: "crate" }, { x: 550, y: 225, w: 64, h: 64, kind: "crate" }, { x: 750, y: 225, w: 64, h: 64, kind: "crate" },
    ],
    items: [{ x: 220, y: 180 }, { x: 510, y: 360 }, { x: 700, y: 370 }, { x: 850, y: 420 }],
    notes: [{ x: 150, y: 350 }, { x: 480, y: 460 }, { x: 870, y: 150 }],
    tasks: [{ x: 382, y: 257 }, { x: 582, y: 257 }, { x: 782, y: 257 }],
    enemies: [{ x: 270, y: 340, kind: "chaser" }, { x: 480, y: 160, kind: "shooter" }, { x: 690, y: 340, kind: "patrol" }, { x: 860, y: 320, kind: "blocker" }],
  },
  n3: {
    width: 960, height: 544, spawn: { x: 80, y: 270 }, npc: { x: 110, y: 105 }, exit: EXIT,
    obstacles: [
      { x: 190, y: 50, w: 160, h: 70, kind: "car" }, { x: 410, y: 50, w: 160, h: 70, kind: "car" }, { x: 700, y: 50, w: 160, h: 70, kind: "car" },
      { x: 170, y: 400, w: 170, h: 70, kind: "car" }, { x: 650, y: 400, w: 170, h: 70, kind: "car" },
    ],
    items: [{ x: 370, y: 280 }, { x: 540, y: 180 }, { x: 850, y: 340 }],
    notes: [{ x: 110, y: 360 }, { x: 600, y: 470 }, { x: 880, y: 150 }], tasks: [],
    enemies: [{ x: 280, y: 300, kind: "chaser" }, { x: 740, y: 320, kind: "patrol" }, { x: 610, y: 170, kind: "shooter" }],
    pads: [{ x: 350, y: 180 }, { x: 460, y: 370 }, { x: 830, y: 220 }], boss: { x: 600, y: 270 },
  },
  n4: {
    width: 960, height: 544, spawn: { x: 75, y: 410 }, npc: { x: 330, y: 110 }, exit: EXIT,
    obstacles: [
      { x: 60, y: 45, w: 240, h: 90, kind: "busStop" }, { x: 550, y: 55, w: 300, h: 125, kind: "bus" },
      { x: 100, y: 350, w: 170, h: 38, kind: "bench" }, { x: 760, y: 360, w: 100, h: 80, kind: "planter" },
    ],
    items: [{ x: 370, y: 200 }, { x: 500, y: 400 }, { x: 850, y: 270 }],
    notes: [{ x: 180, y: 250 }, { x: 410, y: 480 }, { x: 900, y: 400 }],
    tasks: [{ x: 400, y: 120 }, { x: 520, y: 220 }, { x: 880, y: 200 }],
    enemies: [{ x: 330, y: 300, kind: "chaser" }, { x: 620, y: 300, kind: "shooter" }, { x: 840, y: 480, kind: "patrol" }, { x: 450, y: 300, kind: "blocker" }],
  },
};
