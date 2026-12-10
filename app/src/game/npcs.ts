/** Independent NPC artwork; playable hero sprites are never reused for these roles. */
export const NPC_SPRITES: Record<string, string> = {
  "Кот Барабан": "cat",
  "Брат": "brother",
  "Усилитель": "amp",
  "Уличный музыкант": "musician",
  "Музыкант в переходе": "musician",
  "Техник": "technician",
  "Мастер": "technician",
  "Сосед": "neighbor",
  "Подруга": "neighbor",
  "Продавец": "seller",
  "Бариста": "seller",
  "Администратор": "seller",
  "Охранник клуба": "guard",
  "Охранник": "guard",
  "Водитель": "driver",
};

export function npcPath(name: string): string {
  return `assets/npcs/${NPC_SPRITES[name] ?? "neighbor"}.png`;
}

export function npcHeight(name: string): number {
  if (name === "Кот Барабан") return 54;
  if (name === "Усилитель") return 70;
  return 74;
}
