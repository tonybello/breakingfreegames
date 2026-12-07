import { useEffect, useRef, useState } from "react";
import { queueInteract, setMoveVector } from "@bfg/game-engine";

export type PlayLayout = "desktop" | "portrait" | "landscape";

function readLayout(): PlayLayout {
  if (typeof window === "undefined") return "desktop";
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  if (!coarse) return "desktop";
  const portrait = window.matchMedia("(orientation: portrait)").matches;
  if (portrait && window.matchMedia("(max-width: 520px)").matches) return "portrait";
  if (window.matchMedia("(max-height: 640px)").matches) return "landscape";
  return "desktop";
}

export function usePlayLayout(): PlayLayout {
  const [layout, setLayout] = useState<PlayLayout>(readLayout);
  useEffect(() => {
    const queries = ["(pointer: coarse)", "(orientation: portrait)", "(max-width: 520px)", "(max-height: 640px)"].map((query) =>
      window.matchMedia(query),
    );
    const apply = () => setLayout(readLayout());
    apply();
    for (const query of queries) query.addEventListener("change", apply);
    return () => {
      for (const query of queries) query.removeEventListener("change", apply);
    };
  }, []);
  return layout;
}

export function useTouchControls(): boolean {
  return usePlayLayout() !== "desktop";
}

export function MobileControls({ overlay = false }: { overlay?: boolean }) {
  return (
    <div
      className={
        overlay
          ? "pointer-events-none absolute inset-x-0 bottom-2 z-10 flex items-end justify-between px-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] pb-[env(safe-area-inset-bottom)]"
          : "mt-3 flex items-center justify-between gap-4"
      }
    >
      <Joystick />
      <button
        type="button"
        className={`${overlay ? "pointer-events-auto h-16 w-16" : "h-20 w-20"} rounded-full bg-cyan text-sm font-semibold text-ink`}
        aria-label="Use"
        onPointerDown={(event) => {
          event.preventDefault();
          queueInteract();
        }}
        onClick={() => queueInteract()}
      >
        Use
      </button>
    </div>
  );
}

function Joystick() {
  const ref = useRef<HTMLDivElement>(null);
  const active = useRef(false);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  function update(clientX: number, clientY: number) {
    const element = ref.current;
    if (!element) return;
    const rect = element.getBoundingClientRect();
    const dx = (clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    setMoveVector(dx, dy);
    const magnitude = Math.hypot(dx, dy);
    const scale = magnitude > 1 ? 1 / magnitude : 1;
    setKnob({ x: dx * scale * 28, y: dy * scale * 28 });
  }

  function end() {
    active.current = false;
    setMoveVector(0, 0);
    setKnob({ x: 0, y: 0 });
  }

  return (
    <div
      ref={ref}
      className="pointer-events-auto relative h-24 w-24 touch-none rounded-full border border-cyan/40 bg-black/40"
      role="group"
      aria-label="Move character"
      onPointerDown={(event) => {
        active.current = true;
        event.currentTarget.setPointerCapture(event.pointerId);
        update(event.clientX, event.clientY);
      }}
      onPointerMove={(event) => {
        if (active.current) update(event.clientX, event.clientY);
      }}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <span
        className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan"
        style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
      />
    </div>
  );
}
