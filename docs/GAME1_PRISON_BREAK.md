# The Great Escape — Prison Break

Chapter 1 is a top-down walk through five rooms. The character starts in Cell Block A.

| Area | What you do |
| --- | --- |
| Cell Block A | Talk to Nova. Pick up the free Book of Freedom. Pass the vision terminal. The east door then opens. |
| The Yard | Talk to Rex if you want the rumor. Collect the training cache once. Help Lina walk the numbered footprints. The south door leads to the workshop. |
| The Workshop | Talk to Quill. Help Omar build his lamp. Craft a Signal Key for 25 simulated POL. The optional joining-journey simulator is here. The east door opens with the key. |
| Server Core | Talk to Bit. Help Sable cut the auto-spend cable if you want a third rescue. Put a transaction in order. You receive a Gate Cipher. |
| Outer Gate | Activate the gate while carrying both tools, after at least two citizens are free. |

## Lessons

Vision terminal:

1. The secret is your key for approving play-money POL.
2. Only you can spend it, by choosing an action in this game.
3. You cannot cash it out. It has no real-world value.

Passing pays 15 POL.

Core console, in this order:

1. Create the transaction.
2. Sign with your key.
3. Broadcast to the network.
4. Wait for confirmation.

Passing pays 10 POL and places a Gate Cipher in the pack. The cipher is a game item, not a credential.

## Economy

| Event | Simulated POL |
| --- | --- |
| Vision lesson | +15 |
| Training cache | +20 |
| Signal Key | −25 |
| Core lesson | +10 |

A finished run holds **20 POL**. Repeating a claim does not pay again. The API is the authority. The Phaser scene only asks for an action.

Tools are `signal_key` and `gate_cipher`. They do not exist outside this save.

## Level 1 — Visionary

The achievement is granted when the gate opens after the vision lesson, the cache, the Signal Key, the core lesson, and at least two citizen rescues. The in-game copy states that this is an educational rank on Breaking Free World and not a Breaking Free membership level.

The Power of Two achievement and the Freedom Beacon are granted on the second rescue. They are a lesson, not a referral and not a membership. The Book of Freedom is a free backpack tool. The workshop simulator can show a fictional $9.99 joining story, a fictional newcomer's 13 POL, and a one-time illustrative 10 POL sponsor boost. That story does not buy a book, move cryptocurrency, activate a membership, or change the educational rank. It is not required to finish the chapter.

XP is separate from that rank. Talking to each character, reading the book, freeing Lina and Omar, and finishing each objective adds XP. That run totals 555 XP. The rank label stays **Intake** or **Initiate** until the gate, then becomes **Level 1 — Visionary**. Older saves still load. Missing new fields become empty, and a chapter that was already complete stays complete.

## Saves

Each accepted action is written to `users/{uid}` in Firestore. The web app listens to that document. Leaving and coming back, while the emulators are still running, restores the room, the wallet, the tools, and the achievements.
