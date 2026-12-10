import { LEVEL_LAYOUTS, type LevelLayout } from "./layouts";

/** Collision and interaction positions measured on the approved 960 px artwork. */
const ART_LAYOUTS: Record<string, Partial<LevelLayout>> = {
  m1: {
    spawn: { x: 690, y: 620 }, npc: { x: 190, y: 330 },
    obstacles: [
      { x: 24, y: 24, w: 912, h: 24, kind: "wall" },
      { x: 35, y: 55, w: 170, h: 240, kind: "shelf" },
      { x: 270, y: 120, w: 310, h: 200, kind: "drums" },
      { x: 720, y: 190, w: 215, h: 285, kind: "desk" },
      { x: 232, y: 416, w: 360, h: 258, kind: "bed" },
      { x: 582, y: 490, w: 70, h: 120, kind: "nightstand" },
      { x: 28, y: 350, w: 120, h: 372, kind: "dresser" },
      { x: 825, y: 485, w: 105, h: 225, kind: "dresser" },
    ],
    items: [{ x: 640, y: 385 }, { x: 790, y: 510 }, { x: 330, y: 715 }],
    tasks: [{ x: 190, y: 390 }, { x: 705, y: 340 }, { x: 640, y: 260 }],
  },
  m2: {
    npc: { x: 220, y: 140 },
    obstacles: [
      { x: 300, y: 24, w: 360, h: 181, kind: "stage" },
      { x: 30, y: 40, w: 150, h: 150, kind: "tree" }, { x: 780, y: 40, w: 150, h: 150, kind: "tree" },
      { x: 30, y: 290, w: 150, h: 190, kind: "tree" }, { x: 780, y: 290, w: 150, h: 190, kind: "tree" },
      { x: 110, y: 175, w: 90, h: 60, kind: "bench" }, { x: 730, y: 180, w: 85, h: 60, kind: "bench" },
      { x: 420, y: 420, w: 120, h: 45, kind: "bench" },
      { x: 270, y: 330, w: 110, h: 50, kind: "planter" }, { x: 580, y: 330, w: 110, h: 50, kind: "planter" },
    ],
    notes: [{ x: 200, y: 300 }, { x: 850, y: 270 }, { x: 300, y: 460 }],
    tasks: [{ x: 290, y: 215 }, { x: 670, y: 215 }, { x: 480, y: 350 }],
    enemies: [{ x: 340, y: 300, kind: "patrol" }, { x: 620, y: 320, kind: "shooter" }, { x: 740, y: 390, kind: "chaser" }],
  },
  m3: {
    npc: { x: 160, y: 260 },
    obstacles: [
      { x: 80, y: 60, w: 110, h: 160, kind: "shelf" },
      { x: 220, y: 65, w: 60, h: 150, kind: "speaker" }, { x: 700, y: 65, w: 55, h: 150, kind: "speaker" },
      { x: 350, y: 85, w: 250, h: 145, kind: "drums" },
      { x: 770, y: 170, w: 130, h: 130, kind: "desk" },
      { x: 55, y: 340, w: 90, h: 125, kind: "speaker" }, { x: 815, y: 340, w: 85, h: 125, kind: "speaker" },
    ],
    items: [{ x: 290, y: 180 }, { x: 290, y: 370 }, { x: 760, y: 340 }],
    pads: [{ x: 340, y: 250 }, { x: 480, y: 390 }, { x: 760, y: 260 }],
  },
  m4: {
    npc: { x: 160, y: 200 },
    obstacles: [
      { x: 24, y: 24, w: 912, h: 135, kind: "wall" }, { x: 24, y: 490, w: 912, h: 30, kind: "wall" },
      { x: 24, y: 120, w: 110, h: 120, kind: "wall" }, { x: 24, y: 330, w: 110, h: 150, kind: "wall" },
      { x: 826, y: 120, w: 110, h: 120, kind: "wall" }, { x: 826, y: 330, w: 110, h: 150, kind: "wall" },
      { x: 245, y: 24, w: 80, h: 186, kind: "column" }, { x: 630, y: 24, w: 80, h: 186, kind: "column" },
      { x: 245, y: 335, w: 80, h: 155, kind: "column" }, { x: 630, y: 335, w: 80, h: 155, kind: "column" },
    ],
    notes: [{ x: 160, y: 400 }, { x: 480, y: 190 }, { x: 800, y: 410 }],
    enemies: [{ x: 380, y: 280, kind: "chaser" }, { x: 580, y: 190, kind: "shooter" }, { x: 760, y: 380, kind: "patrol" }, { x: 780, y: 220, kind: "blocker" }],
  },
  z1: {
    obstacles: [
      { x: 24, y: 24, w: 912, h: 20, kind: "wall" },
      { x: 40, y: 185, w: 225, h: 125, kind: "bicycle" },
      { x: 300, y: 180, w: 430, h: 165, kind: "desk" }, { x: 440, y: 330, w: 115, h: 65, kind: "chair" },
      { x: 350, y: 435, w: 275, h: 275, kind: "bed" },
      { x: 260, y: 565, w: 90, h: 145, kind: "nightstand" }, { x: 625, y: 440, w: 40, h: 270, kind: "nightstand" },
      // Only the cabinet touches the floor; the tall screen has a walkable space behind it.
      { x: 705, y: 439, w: 223, h: 215, kind: "tv" },
    ],
    items: [{ x: 110, y: 370 }, { x: 650, y: 410 }, { x: 735, y: 710 }],
    notes: [{ x: 280, y: 390 }, { x: 700, y: 710 }, { x: 900, y: 290 }],
    tasks: [{ x: 320, y: 445 }, { x: 690, y: 370 }, { x: 720, y: 710 }],
  },
  z2: {
    spawn: { x: 150, y: 450 }, npc: { x: 230, y: 210 },
    obstacles: [
      { x: 20, y: 75, w: 180, h: 160, kind: "shelf" },
      { x: 200, y: 70, w: 170, h: 120, kind: "shelf" }, { x: 700, y: 60, w: 140, h: 155, kind: "shelf" },
      { x: 835, y: 60, w: 101, h: 160, kind: "shelf" }, { x: 835, y: 320, w: 101, h: 35, kind: "shelf" },
      { x: 320, y: 245, w: 170, h: 195, kind: "counter" },
      { x: 650, y: 335, w: 260, h: 155, kind: "counter" },
      { x: 35, y: 370, w: 70, h: 105, kind: "planter" },
    ],
    items: [{ x: 240, y: 230 }, { x: 590, y: 170 }, { x: 700, y: 300 }],
    notes: [{ x: 150, y: 360 }, { x: 300, y: 400 }, { x: 800, y: 300 }],
    tasks: [{ x: 620, y: 300 }, { x: 630, y: 360 }, { x: 840, y: 510 }],
    enemies: [{ x: 290, y: 340, kind: "patrol" }, { x: 610, y: 300, kind: "shooter" }, { x: 800, y: 240, kind: "blocker" }],
  },
  z3: {
    spawn: { x: 320, y: 270 }, npc: { x: 150, y: 180 },
    obstacles: [
      { x: 24, y: 35, w: 106, h: 185, kind: "shelf" },
      { x: 180, y: 90, w: 220, h: 110, kind: "workbench" }, { x: 540, y: 90, w: 240, h: 110, kind: "workbench" },
      { x: 800, y: 90, w: 120, h: 110, kind: "workbench" },
      { x: 50, y: 205, w: 120, h: 135, kind: "speaker" }, { x: 190, y: 230, w: 70, h: 95, kind: "crate" },
      { x: 24, y: 340, w: 176, h: 170, kind: "workbench" }, { x: 720, y: 340, w: 200, h: 170, kind: "workbench" },
      { x: 845, y: 210, w: 85, h: 105, kind: "cabinet" },
    ],
    items: [{ x: 420, y: 180 }, { x: 530, y: 340 }, { x: 810, y: 310 }],
    notes: [{ x: 220, y: 350 }, { x: 500, y: 90 }, { x: 680, y: 480 }],
    enemies: [{ x: 400, y: 290, kind: "chaser" }, { x: 780, y: 320, kind: "shooter" }, { x: 500, y: 220, kind: "blocker" }],
  },
  z4: {
    npc: { x: 90, y: 230 },
    obstacles: [
      { x: 24, y: 24, w: 912, h: 175, kind: "facade" },
      { x: 105, y: 380, w: 195, h: 100, kind: "car" }, { x: 620, y: 380, w: 205, h: 100, kind: "car" },
      { x: 25, y: 140, w: 30, h: 110, kind: "lamp" }, { x: 835, y: 340, w: 30, h: 150, kind: "lamp" },
    ],
    items: [{ x: 290, y: 230 }, { x: 520, y: 300 }, { x: 820, y: 300 }],
    notes: [{ x: 330, y: 460 }, { x: 450, y: 420 }, { x: 880, y: 230 }],
    tasks: [{ x: 330, y: 225 }, { x: 610, y: 225 }, { x: 850, y: 220 }],
  },
  a1: {
    obstacles: [
      { x: 24, y: 24, w: 912, h: 21, kind: "wall" },
      { x: 45, y: 45, w: 390, h: 245, kind: "wardrobe" },
      { x: 495, y: 140, w: 255, h: 265, kind: "bed" },
      { x: 445, y: 150, w: 50, h: 120, kind: "nightstand" }, { x: 750, y: 170, w: 125, h: 110, kind: "dresser" },
      { x: 890, y: 170, w: 35, h: 220, kind: "mirror" },
      { x: 55, y: 320, w: 80, h: 160, kind: "mirror" }, { x: 80, y: 390, w: 200, h: 260, kind: "piano" },
      { x: 720, y: 475, w: 205, h: 230, kind: "vanity" },
    ],
  },
  a2: {
    spawn: { x: 170, y: 440 }, npc: { x: 220, y: 160 },
    obstacles: [
      { x: 60, y: 60, w: 125, h: 130, kind: "shelf" }, { x: 280, y: 100, w: 510, h: 110, kind: "counter" },
      { x: 125, y: 265, w: 175, h: 115, kind: "table" }, { x: 315, y: 345, w: 190, h: 135, kind: "table" },
      { x: 570, y: 265, w: 180, h: 120, kind: "table" }, { x: 635, y: 400, w: 190, h: 110, kind: "table" },
      { x: 840, y: 250, w: 80, h: 100, kind: "cabinet" },
      { x: 60, y: 400, w: 60, h: 90, kind: "planter" }, { x: 850, y: 360, w: 60, h: 110, kind: "planter" },
    ],
    items: [{ x: 230, y: 230 }, { x: 420, y: 320 }, { x: 550, y: 300 }, { x: 790, y: 370 }],
    notes: [{ x: 110, y: 240 }, { x: 810, y: 180 }, { x: 600, y: 470 }],
    enemies: [{ x: 250, y: 220, kind: "patrol" }, { x: 570, y: 240, kind: "shooter" }, { x: 800, y: 350, kind: "chaser" }, { x: 250, y: 470, kind: "blocker" }],
  },
  a3: {
    obstacles: [
      { x: 180, y: 24, w: 600, h: 160, kind: "curtain" }, { x: 245, y: 235, w: 470, h: 55, kind: "stage" },
      { x: 45, y: 280, w: 150, h: 135, kind: "piano" },
      { x: 115, y: 440, w: 65, h: 85, kind: "speaker" }, { x: 780, y: 440, w: 65, h: 85, kind: "speaker" },
      { x: 875, y: 300, w: 65, h: 60, kind: "speaker" }, { x: 80, y: 200, w: 55, h: 60, kind: "speaker" },
    ],
    items: [{ x: 220, y: 300 }, { x: 500, y: 330 }, { x: 850, y: 320 }],
    notes: [{ x: 150, y: 230 }, { x: 560, y: 320 }, { x: 870, y: 480 }],
    enemies: [{ x: 360, y: 320, kind: "chaser" }, { x: 760, y: 320, kind: "patrol" }, { x: 780, y: 220, kind: "shooter" }],
    pads: [{ x: 350, y: 330 }, { x: 480, y: 430 }, { x: 800, y: 180 }], boss: { x: 620, y: 340 },
  },
  a4: {
    spawn: { x: 280, y: 400 }, npc: { x: 280, y: 200 }, exit: { x: 880, y: 280, w: 34, h: 68 },
    obstacles: [
      { x: 75, y: 40, w: 165, h: 140, kind: "tree" }, { x: 550, y: 40, w: 170, h: 140, kind: "tree" },
      { x: 40, y: 300, w: 160, h: 190, kind: "tree" }, { x: 630, y: 300, w: 160, h: 190, kind: "tree" },
      { x: 330, y: 230, w: 170, h: 130, kind: "fountain" },
      { x: 250, y: 125, w: 95, h: 50, kind: "bench" }, { x: 515, y: 415, w: 90, h: 45, kind: "bench" },
      { x: 190, y: 190, w: 30, h: 115, kind: "lamp" }, { x: 400, y: 60, w: 30, h: 130, kind: "lamp" },
      { x: 400, y: 400, w: 30, h: 110, kind: "lamp" },
      { x: 825, y: 24, w: 111, h: 236, kind: "water" }, { x: 825, y: 350, w: 111, h: 170, kind: "water" },
    ],
    items: [{ x: 260, y: 210 }, { x: 700, y: 200 }, { x: 300, y: 300 }, { x: 580, y: 280 }],
    notes: [{ x: 240, y: 460 }, { x: 480, y: 420 }, { x: 800, y: 280 }],
    tasks: [{ x: 320, y: 220 }, { x: 610, y: 250 }, { x: 820, y: 340 }],
    enemies: [{ x: 260, y: 240, kind: "chaser" }, { x: 690, y: 250, kind: "shooter" }, { x: 500, y: 400, kind: "patrol" }, { x: 600, y: 480, kind: "blocker" }],
  },
  n1: {
    obstacles: [
      { x: 24, y: 24, w: 912, h: 21, kind: "wall" },
      { x: 245, y: 45, w: 175, h: 245, kind: "wardrobe" }, { x: 420, y: 45, w: 340, h: 245, kind: "desk" },
      { x: 90, y: 140, w: 105, h: 150, kind: "fridge" },
      { x: 770, y: 70, w: 70, h: 220, kind: "bass" }, { x: 850, y: 180, w: 80, h: 110, kind: "speaker" },
      { x: 735, y: 345, w: 195, h: 330, kind: "bed" }, { x: 660, y: 535, w: 75, h: 150, kind: "nightstand" },
      { x: 85, y: 460, w: 100, h: 150, kind: "planter" },
    ],
  },
  n2: {
    npc: { x: 180, y: 230 }, exit: { x: 784, y: 238, w: 34, h: 68 },
    obstacles: [
      { x: 50, y: 40, w: 105, h: 150, kind: "shelf" }, { x: 210, y: 60, w: 75, h: 120, kind: "speaker" },
      { x: 295, y: 90, w: 410, h: 115, kind: "workbench" },
      { x: 705, y: 60, w: 110, h: 130, kind: "speaker" }, { x: 830, y: 50, w: 80, h: 155, kind: "cabinet" },
      { x: 35, y: 350, w: 210, h: 130, kind: "workbench" }, { x: 845, y: 210, w: 80, h: 230, kind: "workbench" },
      { x: 295, y: 260, w: 95, h: 135, kind: "crate" }, { x: 450, y: 260, w: 95, h: 135, kind: "crate" }, { x: 605, y: 260, w: 95, h: 135, kind: "crate" },
    ],
    items: [{ x: 260, y: 230 }, { x: 420, y: 330 }, { x: 730, y: 410 }, { x: 800, y: 440 }],
    notes: [{ x: 260, y: 350 }, { x: 480, y: 460 }, { x: 790, y: 230 }],
    tasks: [{ x: 342, y: 250 }, { x: 497, y: 250 }, { x: 652, y: 250 }],
    enemies: [{ x: 270, y: 340, kind: "chaser" }, { x: 420, y: 230, kind: "shooter" }, { x: 740, y: 340, kind: "patrol" }, { x: 800, y: 300, kind: "blocker" }],
  },
  n3: {
    obstacles: [
      { x: 280, y: 40, w: 80, h: 115, kind: "car" }, { x: 435, y: 40, w: 80, h: 115, kind: "car" }, { x: 595, y: 40, w: 75, h: 115, kind: "car" },
      { x: 250, y: 400, w: 85, h: 105, kind: "car" }, { x: 625, y: 400, w: 85, h: 105, kind: "car" },
      { x: 120, y: 24, w: 30, h: 106, kind: "lamp" }, { x: 780, y: 24, w: 30, h: 106, kind: "lamp" },
      { x: 100, y: 330, w: 30, h: 120, kind: "lamp" }, { x: 820, y: 330, w: 30, h: 120, kind: "lamp" },
    ],
    items: [{ x: 370, y: 280 }, { x: 540, y: 180 }, { x: 760, y: 340 }],
    notes: [{ x: 170, y: 360 }, { x: 600, y: 470 }, { x: 880, y: 150 }],
  },
  n4: {
    spawn: { x: 370, y: 420 },
    obstacles: [
      { x: 24, y: 24, w: 86, h: 146, kind: "tree" },
      { x: 110, y: 55, w: 215, h: 175, kind: "busStop" }, { x: 380, y: 25, w: 345, h: 155, kind: "bus" },
      { x: 24, y: 345, w: 306, h: 65, kind: "planter" }, { x: 65, y: 395, w: 180, h: 75, kind: "bench" },
      { x: 550, y: 345, w: 150, h: 155, kind: "planter" },
    ],
    tasks: [{ x: 370, y: 210 }, { x: 520, y: 220 }, { x: 880, y: 200 }],
  },
};

const EXIT_LAYOUTS: Record<string, LevelLayout["exit"]> = {
  m1: { x: 450, y: 680, w: 60, h: 50 },
  m2: { x: 450, y: 475, w: 60, h: 45 },
  m3: { x: 35, y: 170, w: 45, h: 100 },
  m4: { x: 780, y: 240, w: 44, h: 82 },
  z1: { x: 45, y: 580, w: 90, h: 130 },
  z2: { x: 150, y: 430, w: 60, h: 70 },
  z3: { x: 450, y: 440, w: 60, h: 60 },
  z4: { x: 870, y: 210, w: 44, h: 82 },
  a1: { x: 280, y: 660, w: 100, h: 70 },
  a2: { x: 35, y: 195, w: 45, h: 65 },
  a3: { x: 840, y: 220, w: 50, h: 70 },
  a4: { x: 450, y: 440, w: 50, h: 60 },
  n1: { x: 450, y: 660, w: 60, h: 60 },
  n2: { x: 740, y: 450, w: 60, h: 50 },
  n3: { x: 450, y: 440, w: 60, h: 60 },
  n4: { x: 790, y: 240, w: 60, h: 70 },
};

export function approvedLayout(id: string): LevelLayout {
  const base = LEVEL_LAYOUTS[id];
  if (!base) throw new Error(`No authored layout for level ${id}`);
  return { ...base, ...ART_LAYOUTS[id], exit: { ...EXIT_LAYOUTS[id] } };
}
