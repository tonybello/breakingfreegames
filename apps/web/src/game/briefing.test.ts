import { describe, expect, it } from "vitest";
import { CHAPTER_ONE_SPEECH, ESCAPE_TASKS, MOVE_KEYS } from "./briefing";

describe("chapter briefing", () => {
  it("speaks the movement keys, the two circles, and the door", () => {
    expect(CHAPTER_ONE_SPEECH).toContain("forward");
    expect(CHAPTER_ONE_SPEECH).toContain("backward");
    expect(CHAPTER_ONE_SPEECH).toContain("left circle");
    expect(CHAPTER_ONE_SPEECH).toContain("right circle is Use");
    expect(CHAPTER_ONE_SPEECH).toContain("next room");
    expect(MOVE_KEYS.map((item) => item.action)).toEqual(["Forward", "Backward", "Left", "Right"]);
  });

  it("lists the escape tasks through the outer gate", () => {
    expect(ESCAPE_TASKS[0]).toContain("Nova");
    expect(ESCAPE_TASKS.at(-1)).toContain("outer gate");
  });
});
