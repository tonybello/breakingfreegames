import { normalizeVector } from "./movement.js";

export const controlBus = {
  x: 0,
  y: 0,
  interactQueued: false,
  blockMovement: false,
};

export function setMoveVector(x: number, y: number): void {
  const next = normalizeVector(x, y);
  controlBus.x = next.x;
  controlBus.y = next.y;
}

let lastInteractAt = 0;

export function queueInteract(): void {
  const now = Date.now();
  if (now - lastInteractAt < 400) return;
  lastInteractAt = now;
  controlBus.interactQueued = true;
}

export function consumeInteract(): boolean {
  const queued = controlBus.interactQueued;
  controlBus.interactQueued = false;
  return queued;
}

export function setMovementBlocked(blocked: boolean): void {
  controlBus.blockMovement = blocked;
  if (blocked) {
    controlBus.x = 0;
    controlBus.y = 0;
    controlBus.interactQueued = false;
  }
}

export function resetControlBus(): void {
  controlBus.x = 0;
  controlBus.y = 0;
  controlBus.interactQueued = false;
  controlBus.blockMovement = false;
}
