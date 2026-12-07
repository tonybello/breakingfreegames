import type { CoreStepId, PuzzleId } from "./ids.js";
import { CORE_STEP_IDS } from "./ids.js";

export interface VisionAnswer {
  custody: "password" | "secret" | "inmate-id";
  control: "authorized" | "any-npc" | "marketplace";
  nature: "real" | "simulated" | "membership";
}

export interface CoreAnswer {
  order: CoreStepId[];
}

export interface VisionQuestion {
  id: keyof VisionAnswer;
  prompt: string;
  options: { id: VisionAnswer[keyof VisionAnswer]; label: string }[];
}

export const VISION_QUESTIONS: readonly VisionQuestion[] = [
  {
    id: "custody",
    prompt: "Your game wallet has a secret. What is that secret?",
    options: [
      { id: "password", label: "A password the prison keeps for you" },
      { id: "secret", label: "Your key. It approves spending your play-money POL" },
      { id: "inmate-id", label: "Your inmate number" },
    ],
  },
  {
    id: "control",
    prompt: "Who is allowed to spend your play-money POL?",
    options: [
      { id: "any-npc", label: "Any character, without asking you" },
      { id: "authorized", label: "Only you, when you choose an action in this game" },
      { id: "marketplace", label: "The Breaking Free marketplace website" },
    ],
  },
  {
    id: "nature",
    prompt: "Can you cash this POL out as real money?",
    options: [
      { id: "real", label: "Yes. It is real cryptocurrency you can withdraw" },
      { id: "simulated", label: "No. It is play money for this game and has no real-world value" },
      { id: "membership", label: "It counts as a Breaking Free membership level" },
    ],
  },
];

/** Display order is intentionally not the solution order. */
export const CORE_STEP_CHOICES: readonly { id: CoreStepId; label: string }[] = [
  { id: "broadcast", label: "Broadcast to the network" },
  { id: "create", label: "Create the transaction" },
  { id: "confirm", label: "Wait for confirmation" },
  { id: "sign", label: "Sign with your key" },
];

const CORRECT_ORDER: readonly CoreStepId[] = ["create", "sign", "broadcast", "confirm"];

export const PUZZLE_HINTS: Record<PuzzleId, string> = {
  "vision-terminal":
    "The secret is your own key for approving a spend. Only you can spend the play money, and you cannot cash it out.",
  "core-sequence": "Something is written, then signed, then sent, then accepted.",
};

export function gradeVision(answer: VisionAnswer): boolean {
  return answer.custody === "secret" && answer.control === "authorized" && answer.nature === "simulated";
}

export function gradeCore(answer: CoreAnswer): boolean {
  if (answer.order.length !== CORRECT_ORDER.length) return false;
  return answer.order.every((step, index) => step === CORRECT_ORDER[index]);
}

export function isCoreStepList(value: unknown): value is CoreStepId[] {
  if (!Array.isArray(value) || value.length !== CORE_STEP_IDS.length) return false;
  const seen = new Set<string>();
  for (const step of value) {
    if (typeof step !== "string" || !CORE_STEP_IDS.includes(step as CoreStepId) || seen.has(step)) {
      return false;
    }
    seen.add(step);
  }
  return true;
}
