export const CHAPTER_ONE_SPEECH = [
  "Chapter 1, The Great Escape.",
  "W or the up arrow moves you forward. S or the down arrow moves you backward. A or the left arrow moves you left. D or the right arrow moves you right.",
  "On a phone, the left circle is the move pad. Push it to walk. The right circle is Use.",
  "E, Space, or Use talks to someone, picks something up, or opens a door.",
  "Walk up to a door and press Use to go into the next room.",
  "To escape, talk to Nova, take the Book of Freedom, answer the vision terminal, lock the fictional private key in the software safe and copy the wallet address, collect the yard drop, rescue two citizens, craft the Signal Key, solve the core cipher, and open the outer gate.",
  "The book and at least 12 simulated POL award Level 1, Visionary.",
].join(" ");

export const MOVE_KEYS = [
  { key: "W or ↑", action: "Forward" },
  { key: "S or ↓", action: "Backward" },
  { key: "A or ←", action: "Left" },
  { key: "D or →", action: "Right" },
] as const;

export const ESCAPE_TASKS = [
  "Talk to Nova in Cell Block A.",
  "Pick up the Book of Freedom.",
  "Answer the vision terminal.",
  "Copy the fictional private key into the software safe, and copy the wallet address.",
  "Collect the training drop in the yard.",
  "Rescue two citizens.",
  "Craft the Signal Key in the workshop.",
  "Arrange the four steps of a transaction in the server core.",
  "Carry the Signal Key and the Gate Cipher to the outer gate and open it.",
] as const;
