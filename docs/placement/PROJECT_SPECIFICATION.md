# Project specification

**Product:** Breaking Free World  
**Client:** Tony Bello, Breaking Free Academy  
**Builds on:** Chapter 1, The Great Escape — Prison Break  
**Research site:** https://breakingfreeworld.com

This specification tells a placement group how to add one chapter so it fits the platform that already runs Chapter 1. Read the client requirements first. Use the workbook to set up the machine and split the work.

## 1. Platform you are extending

The repository is an npm workspace. Node.js 20 or newer is required.

| Folder | Job | Rule for your chapter |
| --- | --- | --- |
| `apps/web` | React, TypeScript, Vite, Tailwind. Login, world map, lesson screens, HUD. | Present the chapter and send player actions. Do not write the balance from the browser. |
| `apps/api` | Express API. Checks the Firebase login, applies the action, saves the profile. | This is the only place that commits a reward, a tool, or a rank. |
| `packages/shared` | Types, lesson grading, dialogue data, the 12-chapter registry, simulated wallet rules. | Put lesson content and grading here. No network calls. No real keys. |
| `packages/game-engine` | Phaser 3. Movement, rooms, collisions. | Draw and move. Do not grant POL or ranks from the scene. |
| `packages/firebase-config` | Firebase client and emulator setup for this project. | Leave the credentials and project id as they are. |

The player’s save is a Firestore document at `users/{uid}`. Security rules let the signed-in player read that document. They do not let the browser write it. The API writes it with the Admin SDK.

A simulated wallet has `kind: "simulated"` and `asset: "POL_SIM"`. Parser code rejects a profile that points at a member account, a real wallet, or an affiliate account. Keep those three fields `null`.

Local run, tests, and controls are documented in `docs/LOCAL_DEVELOPMENT.md`. Architecture detail is in `docs/ARCHITECTURE.md`. The switched-off connections are listed in `docs/FUTURE_INTEGRATIONS.md`.

## 2. What Chapter 1 already proves

Copy this shape. Change the setting, the characters, and the lesson.

1. The world map reads `GAMES` in `packages/shared/src/games.ts`. A chapter with `status: "playable"` gets a Play button. The other chapters are `reserved`.
2. Play opens `/play/:gameId`. Today the play screen and the API action route are built for `prison-break`.
3. The Phaser scene walks rooms of 960 by 540. Doors check a flag or a tool. Characters, terminals, and pickups are data, then drawn.
4. The browser sends an intent such as “talk”, “submit this answer”, or “use the gate”. `parseIntent` rejects anything outside the allowed list.
5. `applyIntent` in `packages/shared` decides the new save. The API stores that save.
6. Puzzle answers are graded in `packages/shared`. A wrong answer changes nothing except feedback.
7. Rewards are one-time. The reducer records them on a ledger. Playing the lesson again does not add another row.
8. The web app listens to `users/{uid}` and redraws. A refresh restores the room and the balance while the emulators are running.
9. Automated tests cover a full Chapter 1 run, grading, and the rule that the balance is simulated.

`assertGameRegistry()` currently expects exactly one playable chapter, `prison-break`. When your chapter becomes playable, update that check so Chapter 1 and your chapter are the playable set, and so the registry still has exactly the twelve ids in `GAME_IDS`.

## 3. Save model for chapters 2 to 12

Chapter 1’s save is `profile.save`, typed as `PrisonBreakSave`, with `educationalLevel` of `0` or `1`. Leave that shape working.

Add later chapters beside it, not inside Chapter 1’s flags.

Required shape:

- the same login and the same `users/{uid}` document
- Chapter 1’s save unchanged in meaning: a finished Visionary run still loads
- one save object per later chapter, keyed by that chapter’s `GameId`
- each chapter save holds its own room, flags, tools, lesson progress, XP, and educational rank
- each chapter wallet is simulated POL, with its own ledger
- a reward in one chapter does not change another chapter’s balance
- `memberLink`, `realWalletLink`, and `affiliateLink` stay `null`
- older documents that only contain a Chapter 1 save still load, with the new chapter saves treated as “not started”

Agree this profile change with the employer before two groups edit it. One group lands the empty slot and the tests that Chapter 1 still finishes. Every other group fills its own slot on a branch.

## 4. Chapter content requirements

Every chapter from 2 to 12 meets this minimum. Names and lesson aims are in the client requirements.

### 4.1 World

- Four or more rooms. Each room has a name and a one-line blurb.
- Rooms connect by doors. At least one door starts closed and opens when a lesson flag is set or when the player carries a chapter tool.
- The player starts in the first room of that chapter.
- Movement uses the existing keyboard controls and the existing on-screen stick and Use button.
- Interact only when the player is near the character, terminal, or door, matching Chapter 1.

### 4.2 Characters and words

- Three or more characters.
- Each character has a name, a role, a room, a first conversation of two or three short lines, and a repeat line.
- The first conversation teaches. The repeat line reminds.
- Original writing. You may study https://breakingfreeworld.com and then write your own lines.
- No prices, fees, or real-money amounts in dialogue, hints, briefings, or UI.
- The fictional key, address, or backup phrase, if your lesson needs one, is clearly a lesson value. Chapter 7 and Chapter 10 must include that label on screen.

### 4.3 Lesson

- At least one graded activity. Use either three multiple-choice questions or one ordering task, following `packages/shared/src/puzzles.ts`.
- The correct answers live in `packages/shared` and are checked there. The Phaser scene does not decide the grade.
- A hint describes the idea. The hint is available after a wrong try.
- Passing sets a flag, can grant a one-time simulated POL reward, and can place a chapter tool in the pack.
- Failing leaves the flag unset and the balance unchanged.

### 4.4 Finish

- A final control in the last room checks the lesson flag and any required tool.
- Activating it sets the chapter status to complete and sets that chapter’s educational rank.
- The rank title matches the client requirements table, for example `Level 2 — Contributor`.
- The completion screen states that the rank is an educational rank in Breaking Free World, and that the POL is simulated teaching money that stays in the game.

### 4.5 Chapter-specific lesson test

The graded activity must check the idea in this table. You write the questions. The employer agrees them in the one-page design.

| Id | Chapter | The correct answer path demonstrates |
| --- | --- | --- |
| `open-ledger` | The Open Ledger | A shared record is public. An address can be shared. A private key cannot. A single edited line is visible because others can compare the record. |
| `keyforge-citadel` | Keyforge Citadel | The player keeps the fictional key, names what the key does, and refuses a character who offers to hold it for them. |
| `consensus-reef` | Consensus Reef | The player waits until several independent checkers agree, and rejects a single checker that claims to speak for the whole network. |
| `practice-market` | The Practice Market | The player completes a practice exchange inside this chapter, states that the result stays in the simulation, and spots a line that treats the result as a guaranteed outcome. |
| `node-runners` | Node Runners | The player sees a practice node fall behind while it is “offline”, catches it up from the shared record, and explains that a leader does not take another person’s key. |
| `seed-vault` | Seed Vault | The player stores a fictional backup phrase in the vault and rejects chat, a photo, and a stranger’s form as places to put it. |
| `bridge-of-trust` | Bridge of Trust | The player moves simulated POL between two practice zones in this chapter and identifies the extra trust placed in the bridge. |
| `governance-spire` | Governance Spire | The player reads two proposals, votes in the simulation, and rejects the proposal that asks for a key or hides the effect of the vote. |
| `cold-storage` | Cold Storage | The player moves a fictional key from a connected desk to an offline vault and rejects a request to reveal it. |
| `public-square` | The Public Square | The player labels one accurate teaching claim, one hype claim, and one claim that asks for a private key. |
| `free-horizon` | Free Horizon | The player answers a short review covering public records, keys, agreement, practice results, backups, and spotting a bad claim. The horizon opens after that review. |

Chapter 12 may refer to ideas from earlier chapters. It still has to be playable on its own for the review questions, with the teaching written in that chapter, so a marker can grade it without requiring every earlier chapter to be finished.

## 5. Wiring a chapter into the platform

Do this in order. Each step should leave `npm test` and Chapter 1 playable.

1. **Registry.** In `packages/shared/src/games.ts`, set your chapter’s `status` to `"playable"` only when the play path works. Update `assertGameRegistry()` in the same change. Leave `multiplayer` as `"reserved"`.
2. **Content module.** Add a folder or a set of files under `packages/shared/src/` named for the chapter: areas, dialogue, puzzle, flags, and a pure reducer. Export them from `packages/shared/src/index.ts`. Do not add your characters to Chapter 1’s `NPC_IDS` unless they belong to Chapter 1.
3. **Tests.** Add unit tests next to the reducer: wrong answer, right answer, reward once, door closed then open, rank awarded, second reward refused. Follow `packages/shared/src/rules.test.ts`.
4. **API.** Accept actions for your `gameId`. Validate the body with a parser as strict as `parseIntent`. Load the profile, run your reducer, save, return the new profile. Reject unknown actions. Follow the Chapter 1 route in `apps/api/src/app.ts`.
5. **Scene.** Add a Phaser scene for your rooms, or a parameterised scene that reads your area data. Movement and collision stay in `packages/game-engine`. The scene emits “the player used this” and waits for the save to come back before it shows a reward.
6. **Web.** The world map Play button for your chapter opens `/play/<game-id>`. `apps/web/src/game/PlayPage.tsx` must call your API route when `gameId` is yours, and keep calling the Chapter 1 route for `prison-break`. Lesson UI can follow `PuzzleDialog.tsx`: show the question, send the answer, render the server’s result.
7. **Copy pass.** Search your chapter for currency symbols and for the words price, fee, cost, buy, and sell used as a real-money offer. Rewrite those lines so they describe the lesson and the simulated balance.

## 6. Simulated balance

Use whole numbers of simulated POL, stored as in Chapter 1’s ledger. The employer agrees the amounts when you submit the one-page design. Keep them small and teach with them.

Rules:

- a passing grade may add a one-time amount
- crafting or using a tool may subtract an amount the player can see before they confirm
- the balance never goes below zero; if the player cannot afford the action, the action does not happen and the game explains why
- repeating a paid action does not pay or charge a second time after it has succeeded
- the ledger entry includes a stable id so a replay cannot double-apply
- no chapter displays a real-world currency amount

## 7. Player-facing copy you must include

Use these meanings even if you adjust the sentence to fit the scene.

- Rank: “Level N — Title is an educational rank in Breaking Free World.”
- Balance: “This POL is simulated teaching money. It stays in this game.”
- Fictional secret, when you show one: “Lesson value only. This is not a real key.”

Chapter 5 also includes: “This practice market runs inside Breaking Free World.”

## 8. Testing and acceptance

### Automated

From the repository root:

```powershell
npm test
npm run typecheck
```

Your tests cover the cases in section 5 step 3. Existing Chapter 1 tests still pass.

### Playtest script

Run the emulators and `npm run dev` as in `docs/LOCAL_DEVELOPMENT.md`. Then:

1. Enter as guest.
2. Open your chapter from the world map.
3. Walk to each character and each door.
4. Submit a wrong lesson answer. Confirm the balance and the flag.
5. Submit the right answer. Confirm the one-time reward and the opened door.
6. Submit the right answer again. Confirm the balance is unchanged.
7. Finish the chapter. Read the rank screen against section 7.
8. Refresh. Confirm the save returned.
9. Open Chapter 1 and complete the vision terminal, or load an existing finished Chapter 1 save, and confirm it still loads.

Record this script in the workbook’s test log with the date, the build you ran, and any defect.

### Definition of done

A chapter is ready for employer review when:

- the playtest script passes on keyboard and on a narrow window using the on-screen controls
- the acceptance list in the client requirements, section 7, is met
- the one-page design matches what was built, or the differences are written down
- `npm test` and `npm run typecheck` pass
- the branch name is `chapter/<game-id>`
- Chapter 1’s playable path is intact

## 9. Defects that send the chapter back

- the browser writes Firestore, or a reward is applied only in Phaser
- a second success increases the balance
- a real key, real recovery phrase, or live address appears
- a price or real-money amount appears
- the chapter calls a member system, a chain, a marketplace, or starts a multiplayer session
- Chapter 1 no longer finishes
- the rank can be awarded while the lesson flag is still unset

## 10. Files to read before you design

| Read this | To learn |
| --- | --- |
| `docs/placement/CLIENT_REQUIREMENTS.md` | What the employer will accept |
| `docs/placement/PROJECT_WORKBOOK.md` | How your group starts and splits tasks |
| `docs/GAME1_PRISON_BREAK.md` | What Chapter 1 contains |
| `docs/LOCAL_DEVELOPMENT.md` | How to run the game |
| `docs/ARCHITECTURE.md` | How a save is committed |
| `packages/shared/src/games.ts` | The twelve chapter slots |
| `packages/shared/src/puzzles.ts` | A graded lesson |
| `packages/shared/src/dialogue.ts` | Character scripts |
| `packages/shared/src/world.ts` | Rooms and doors |
| `packages/shared/src/rules.test.ts` | The test style to copy |
| https://breakingfreeworld.com | Subject knowledge and tone |
| https://breakingfreeworld.com/education | Learning areas to draw from |

On the website, use the education pages, the about pages, and the two disclaimers. Leave the shop and download buttons out of your research notes.
