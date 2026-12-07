import type { PrisonBreakSave } from "./profile.js";
import type { AreaId } from "./ids.js";
import { findDoor as findDoorLink, pointBlocked, type Requirement } from "./world.js";

export function requirementMet(save: PrisonBreakSave, requirement: Requirement): boolean {
  if (requirement.type === "always") return true;
  if (requirement.type === "flag") return save.flags[requirement.flag] === true;
  return save.tools.includes(requirement.tool);
}

export function findDoor(from: AreaId, to: AreaId) {
  return findDoorLink(from, to);
}

export { pointBlocked };
