import { describe, expect, it } from "vitest";
import { AREA_IDS } from "./ids.js";
import { assertGameRegistry, GAMES } from "./games.js";
import {
  DOOR_LINKS,
  START_POSITION,
  coversPoint,
  interactablesFor,
  isWalkable,
  wallsFor,
} from "./world.js";

describe("world geometry", () => {
  it("registers twelve game slots with one playable chapter", () => {
    expect(() => assertGameRegistry()).not.toThrow();
    expect(GAMES).toHaveLength(12);
    expect(GAMES.map((game) => game.chapter)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  });

  it("keeps spawns, doors, and interactables on walkable floor", () => {
    expect(isWalkable(START_POSITION.areaId, START_POSITION.x, START_POSITION.y)).toBe(true);
    for (const link of DOOR_LINKS) {
      expect(isWalkable(link.from, link.trigger.x, link.trigger.y), link.from).toBe(true);
      expect(isWalkable(link.to, link.arrive.x, link.arrive.y), `${link.from}->${link.to}`).toBe(true);
      if (link.side === "east") expect(link.trigger.x).toBeGreaterThan(800);
      if (link.side === "west") expect(link.trigger.x).toBeLessThan(160);
      if (link.side === "north") expect(link.trigger.y).toBeLessThan(120);
      if (link.side === "south") expect(link.trigger.y).toBeGreaterThan(420);
    }
    for (const areaId of AREA_IDS) {
      const items = interactablesFor(areaId);
      for (const item of items) {
        expect(isWalkable(areaId, item.x, item.y), item.id).toBe(true);
      }
      for (let i = 0; i < items.length; i += 1) {
        for (let j = i + 1; j < items.length; j += 1) {
          const distance = Math.hypot(items[i].x - items[j].x, items[i].y - items[j].y);
          expect(distance, `${items[i].id} ${items[j].id}`).toBeGreaterThan(120);
        }
      }
      const sides = DOOR_LINKS.filter((link) => link.from === areaId).map((link) => link.side);
      expect(new Set(sides).size).toBe(sides.length);
    }
  });

  it("opens door gaps and keeps the other walls solid", () => {
    expect(coversPoint(wallsFor("cell-block"), 940, 270)).toBe(false);
    expect(coversPoint(wallsFor("cell-block"), 940, 100)).toBe(true);
    expect(coversPoint(wallsFor("cell-block"), 480, 10)).toBe(true);
    expect(coversPoint(wallsFor("workshop"), 480, 10)).toBe(false);
    expect(coversPoint(wallsFor("yard"), 480, 520)).toBe(false);
    expect(coversPoint(wallsFor("yard"), 100, 520)).toBe(true);
  });
});
