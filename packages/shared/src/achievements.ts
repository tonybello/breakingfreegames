import type { AchievementId } from "./ids.js";

export const ACHIEVEMENTS: Record<AchievementId, { title: string; description: string }> = {
  first_contact: {
    title: "First Contact",
    description: "Speak with Nova in Cell Block A.",
  },
  book_of_freedom: {
    title: "Book of Freedom",
    description: "Pick up the free book in Cell Block A. It is an in-game tool, not a purchase.",
  },
  eyes_open: {
    title: "Eyes Open",
    description: "Pass the vision terminal and describe what the simulated wallet is for.",
  },
  training_drop: {
    title: "Training Drop",
    description: "Collect a one-time simulated POL cache in the yard.",
  },
  citizen_lina: {
    title: "Lina Walks Free",
    description: "Walk Lina's chosen steps and help her leave the yard.",
  },
  citizen_omar: {
    title: "Omar's Lamp",
    description: "Help Omar build a lamp he understands.",
  },
  citizen_sable: {
    title: "Sable's Cable",
    description: "Cut the cable that spends without a signature so Sable can leave.",
  },
  power_of_two: {
    title: "Power of Two",
    description:
      "Help two fictional citizens become free. This is a lesson inside the game, not a referral and not a membership.",
  },
  toolwright: {
    title: "Toolwright",
    description: "Spend simulated POL to craft a Signal Key.",
  },
  core_literate: {
    title: "Core Literate",
    description: "Put a transaction's steps in the working order.",
  },
  level1_visionary: {
    title: "Level 1 — Visionary",
    description:
      "Hold the Book of Freedom and at least 12 simulated POL. This is an educational rank inside Breaking Free World, separate from any Breaking Free membership level.",
  },
  software_safe: {
    title: "Software Safe",
    description:
      "Copy the fictional private key into the software safe and copy the fictional wallet address. A private key lets its holder control that wallet. The address is the part you can share.",
  },
  pathfinder: {
    title: "Pathfinder",
    description: "Find the three freedom marks. Exploring them again pays no simulated POL.",
  },
  practice_round: {
    title: "Practice Round",
    description: "Replay the core sequence after the real lesson. The replay pays no simulated POL.",
  },
};
