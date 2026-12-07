import type { AreaId, NpcId } from "./ids.js";

export interface DialogueScript {
  name: string;
  role: string;
  areaId: AreaId;
  first: readonly string[];
  repeat: readonly string[];
}

export const DIALOGUE: Record<NpcId, DialogueScript> = {
  nova: {
    name: "Nova",
    role: "Former lock designer",
    areaId: "cell-block",
    first: [
      "You made intake. I am Nova. I built locks like these, and I got tired of holding keys that were never mine.",
      "This prison spends, speaks, and stores for the people inside it. The POL you earn here is simulated. It cannot be withdrawn, sold, or sent to a real wallet.",
      "A Book of Freedom is in this block. It is free. Read it, then use the vision terminal. After that, copy the fictional private key into the software safe. Anyone who gets a private key controls that wallet. The address is the part you can share.",
    ],
    repeat: ["The terminal is still the lesson. Simulated POL stays inside this game."],
  },
  rex: {
    name: "Rex",
    role: "Yard runner",
    areaId: "yard",
    first: [
      "Rex. I run the yard, and I trade rumors, not coins. Anyone promising cash for this balance is lying.",
      "I stayed because the loudspeaker said the yard was safer if it held the cache. I want people to see a drop once and stop waiting for it to come back.",
      "The training cache is over there. Collect it once. That is an earned drop inside the simulation.",
    ],
    repeat: ["The cache does not respawn. One drop, one lesson."],
  },
  quill: {
    name: "Quill",
    role: "Workshop engineer",
    areaId: "workshop",
    first: [
      "Quill. I fit tools, and I will not fit one you cannot explain.",
      "The Signal Key costs 25 simulated POL. Once you carry it, the server door pulses so you can see what the key actually opens.",
      "Spend it only if you understand you are spending a teaching balance.",
    ],
    repeat: ["The bench will take 25 POL for a Signal Key, if you still need one."],
  },
  bit: {
    name: "Bit",
    role: "Core archivist",
    areaId: "server-core",
    first: [
      "I am Bit. I keep sequences, because a story that skips a signature is how people lose the right to say no.",
      "Arrange the four steps. Do that and I will issue a Gate Cipher. It lights the outer gate. It is a game item, not a credential.",
      "You can practise the order again afterwards. Practice does not pay another reward.",
    ],
    repeat: ["The console remembers a correct sequence. The cipher stays in your pack."],
  },
  warden: {
    name: "Warden Hologram",
    role: "Gate protocol",
    areaId: "outer-gate",
    first: [
      "Gate protocol online. I check for a Signal Key, a Gate Cipher, and two people walking free with you.",
      "I do not check a bank, a membership, or a marketplace account.",
      "When the gate is ready, activate it. Leaving this ring awards Level 1 — Visionary, an educational rank in Breaking Free World.",
    ],
    repeat: ["The gate is a lesson in carrying your own tools. It is not a payout window."],
  },
};
