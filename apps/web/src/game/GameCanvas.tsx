import { useEffect, useRef } from "react";
import { createPrisonGame, type GameHooks } from "@bfg/game-engine";

export function GameCanvas({
  hooks,
  version,
}: {
  hooks: GameHooks;
  version: string;
}) {
  const parentRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<ReturnType<typeof createPrisonGame> | null>(null);
  const hooksRef = useRef(hooks);
  hooksRef.current = hooks;

  useEffect(() => {
    const parent = parentRef.current;
    if (!parent) return;
    const game = createPrisonGame(parent, {
      getState: () => hooksRef.current.getState(),
      onIntent: (intent) => hooksRef.current.onIntent(intent),
      onUi: (event) => hooksRef.current.onUi(event),
      onProximity: (label) => hooksRef.current.onProximity(label),
      onPosition: (x, y) => hooksRef.current.onPosition(x, y),
    });
    gameRef.current = game;
    return () => {
      game.destroy(true);
      gameRef.current = null;
    };
  }, []);

  useEffect(() => {
    gameRef.current?.events.emit("bfg-state");
  }, [version]);

  return <div ref={parentRef} className="h-full w-full overflow-hidden" />;
}
