import { type LevelDef } from "./content";
import { approvedLayout } from "./approved-layouts";
import type { Enemy, Item, LevelRuntime, Rect, SwitchPad, TaskObject } from "./types";

export function playerSpawn(def: LevelDef): { x: number; y: number } {
  const layout = approvedLayout(def.id);
  if (!layout) throw new Error(`No authored layout for level ${def.id}`);
  return layout.spawn;
}

export function mulberry32(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashText(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return hash >>> 0;
}

export function generateLevel(def: LevelDef, collectedNotes: string[]): LevelRuntime {
  const layout = approvedLayout(def.id);
  if (!layout) throw new Error(`No authored layout for level ${def.id}`);
  if (layout.items.length !== def.items.length || layout.notes.length !== 3 || layout.tasks.length !== def.task.names.length) {
    throw new Error(`Layout content mismatch for level ${def.id}`);
  }

  // Randomness is cosmetic only: animation phase and attack timing never move content.
  const random = mulberry32(hashText(def.id));
  const npc = { x: layout.npc.x, y: layout.npc.y, name: def.npcName, line: def.npc };
  const obstacles: Rect[] = [
    { x: 0, y: 0, w: layout.width, h: 24, kind: "wall" },
    { x: 0, y: layout.height - 24, w: layout.width, h: 24, kind: "wall" },
    { x: 0, y: 0, w: 24, h: layout.height, kind: "wall" },
    { x: layout.width - 24, y: 0, w: 24, h: layout.height, kind: "wall" },
    ...layout.obstacles.map((rect) => ({ ...rect })),
    { x: npc.x - 9, y: npc.y - 10, w: 18, h: 20, kind: "npc" },
  ];

  const items: Item[] = layout.items.map((point, index) => ({
    x: point.x, y: point.y, name: def.items[index], key: `${def.id}:item:${index}`,
    note: false, collected: false, phase: random() * Math.PI * 2,
  }));
  for (let index = 0; index < layout.notes.length; index++) {
    const point = layout.notes[index];
    const key = `${def.id}:note:${index}`;
    items.push({
      x: point.x, y: point.y, name: "Сахарная нота", key, note: true,
      collected: collectedNotes.includes(key), phase: random() * Math.PI * 2,
    });
  }

  const tasks: TaskObject[] = layout.tasks.map((point, index) => ({
    x: point.x, y: point.y, name: def.task.names[index], index, active: false, pulse: 0,
  }));
  const enemies: Enemy[] = layout.enemies.map((point, index) => ({
    x: point.x, y: point.y, homeX: point.x, homeY: point.y, vx: 0, vy: 0,
    kind: point.kind, hp: point.kind === "blocker" ? 2 : 1, alive: true, stun: 0,
    attackClock: 1 + random() * 1.5, phase: random() * Math.PI * 2, spotted: false,
  }));
  const switches: SwitchPad[] = (layout.pads ?? []).map((point) => ({ ...point, active: false, pulse: 0 }));

  return {
    def, worldWidth: layout.width, worldHeight: layout.height, obstacles, items, enemies, switches, tasks,
    exit: { ...layout.exit }, npc, collected: 0, returned: false, taskAnnounced: false,
    score: 0, combo: 0, comboClock: 0, elapsed: 0, hits: 0, hintClock: 0,
    boss: layout.boss ? {
      x: layout.boss.x, y: layout.boss.y, hp: 3, maxHp: 3, active: true,
      vulnerable: 0, attackClock: 1.8, telegraph: 0, chargeTime: 0,
      vx: 0, vy: 0, phase: 0, flash: 0,
    } : null,
  };
}

export function circleRect(x: number, y: number, radius: number, rect: Rect): boolean {
  const nearestX = Math.max(rect.x, Math.min(x, rect.x + rect.w));
  const nearestY = Math.max(rect.y, Math.min(y, rect.y + rect.h));
  const dx = x - nearestX;
  const dy = y - nearestY;
  return dx * dx + dy * dy < radius * radius;
}

export function moveWithCollisions(body: { x: number; y: number }, dx: number, dy: number, radius: number, obstacles: Rect[]): void {
  body.x += dx;
  for (const rect of obstacles) {
    if (!circleRect(body.x, body.y, radius, rect)) continue;
    body.x = dx > 0 ? rect.x - radius : rect.x + rect.w + radius;
  }
  body.y += dy;
  for (const rect of obstacles) {
    if (!circleRect(body.x, body.y, radius, rect)) continue;
    body.y = dy > 0 ? rect.y - radius : rect.y + rect.h + radius;
  }
}
