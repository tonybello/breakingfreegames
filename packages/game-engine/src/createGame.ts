import { PrisonWorld } from "./PrisonWorld.js";
import type { GameHooks } from "./types.js";

export interface PrisonView {
  destroy(removeCanvas?: boolean): void;
  events: { emit(name: string): void };
}

export function createPrisonGame(parent: HTMLElement, hooks: GameHooks): PrisonView {
  const world = new PrisonWorld(parent, hooks);
  return {
    destroy(removeCanvas?: boolean) {
      world.destroy(removeCanvas);
    },
    events: {
      emit(name: string) {
        if (name === "bfg-state") world.refreshFromSave();
      },
    },
  };
}
