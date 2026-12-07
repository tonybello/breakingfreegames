import { describe, expect, it } from "vitest";
import type { GameEvent } from "@bfg/shared";
import { cueFor } from "./audio.js";

describe("game cues", () => {
  it("uses a fanfare for an achievement and keeps it distinct from progress", () => {
    const events: GameEvent[] = [
      { type: "xp", amount: 10 },
      { type: "achievement", id: "first_contact", title: "First Contact" },
    ];
    expect(cueFor(events)).toBe("achievement");
  });

  it("uses a progress chime for experience, travel, rescues, and story notes", () => {
    expect(cueFor([{ type: "xp", amount: 45 }])).toBe("progress");
    expect(cueFor([{ type: "traveled", areaId: "yard" }])).toBe("progress");
    expect(cueFor([{ type: "rescued", citizenId: "lina", name: "Lina" }])).toBe("progress");
    expect(cueFor([{ type: "notice", message: "The yard door is open." }])).toBe("progress");
  });

  it("stays silent when nothing happened", () => {
    expect(cueFor([])).toBeNull();
  });
});
