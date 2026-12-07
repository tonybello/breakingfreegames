import { describe, expect, it } from "vitest";
import { combineAxes, normalizeVector } from "./movement.js";
import { positionBlocked } from "./space.js";

describe("movement", () => {
  it("keeps a diagonal keyboard vector at full speed instead of faster", () => {
    const vector = combineAxes({ x: 1, y: 1 }, { x: 0, y: 0 });
    expect(Math.hypot(vector.x, vector.y)).toBeCloseTo(1);
  });

  it("drops a tiny joystick drift", () => {
    expect(normalizeVector(0.02, -0.03)).toEqual({ x: 0, y: 0 });
  });

  it("caps a stretched pointer vector", () => {
    const vector = normalizeVector(3, 0);
    expect(vector.x).toBeCloseTo(1);
    expect(vector.y).toBe(0);
  });

  it("keeps the cell floor open and blocks the walls and the bunk", () => {
    expect(positionBlocked("cell-block", 220, 340)).toBe(false);
    expect(positionBlocked("cell-block", 860, 270)).toBe(false);
    expect(positionBlocked("cell-block", 480, 10)).toBe(true);
    expect(positionBlocked("cell-block", 150, 120)).toBe(true);
  });
});
