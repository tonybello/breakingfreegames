import { ROOM_HEIGHT, ROOM_WIDTH, pointBlocked, wallsFor, type AreaId } from "@bfg/shared";

function pointInRect(x: number, y: number, rect: { x: number; y: number; w: number; h: number }): boolean {
  return x >= rect.x && y >= rect.y && x <= rect.x + rect.w && y <= rect.y + rect.h;
}

function inflate(rect: { x: number; y: number; w: number; h: number }, amount: number): { x: number; y: number; w: number; h: number } {
  return { x: rect.x - amount, y: rect.y - amount, w: rect.w + amount * 2, h: rect.h + amount * 2 };
}

/** Game pixels per metre. The prison plan stays on the same grid the rules already use. */
export const PX = 80;

export const WALL_HEIGHT = 3.8;

export function gameToWorld(x: number, y: number): { x: number; z: number } {
  return { x: (x - ROOM_WIDTH / 2) / PX, z: (y - ROOM_HEIGHT / 2) / PX };
}

export function worldToGame(x: number, z: number): { x: number; y: number } {
  return { x: x * PX + ROOM_WIDTH / 2, y: z * PX + ROOM_HEIGHT / 2 };
}

/** Feet cannot pass through a wall or a piece of furniture. Door gaps stay open. */
export function positionBlocked(areaId: AreaId, x: number, y: number): boolean {
  if (x < 14 || y < 14 || x > ROOM_WIDTH - 14 || y > ROOM_HEIGHT - 14) return true;
  if (pointBlocked(areaId, x, y, 12)) return true;
  return wallsFor(areaId).some((wall) => pointInRect(x, y, inflate(wall, 6)));
}
