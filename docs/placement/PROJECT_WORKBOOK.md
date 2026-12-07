# Project workbook

**Placement:** Breaking Free World, chapters 2 to 12  
**Client:** Tony Bello, Breaking Free Academy  
**Group size:** 2 or 3 students  
**Research site:** https://breakingfreeworld.com

This workbook gets your group from a fresh machine to a chapter you can build. Keep it with your placement evidence. Fill in the boxes as you go.

Read these in order:

1. `docs/placement/CLIENT_REQUIREMENTS.md` — what the employer wants
2. `docs/placement/PROJECT_SPECIFICATION.md` — how a chapter fits the code
3. This workbook — how you start, split the work, and check it

## 1. What you are making

Chapter 1, Prison Break, is already in the game. Your group builds **one** of the other chapters so a beginner can walk it, pass a lesson, and earn that chapter’s educational rank.

The world map already lists all twelve. Yours will say **Play** when it is ready. Until then it says **Reserved**.

You will be confident to start when your group can say:

- which chapter you own
- which person is leading the words, the rooms, and the rules
- what the player will be able to explain after they finish
- where Chapter 1 does the same job in the code, so you can copy the pattern

## 2. First session: get the game running

You need Node.js 20 or newer, npm 10 or newer, and a JDK (Java 11 or newer) so the local Firebase emulators can start.

From the repository root, in PowerShell:

```powershell
node -v
npm -v
java -version
npm install
```

Leave this terminal open:

```powershell
npm run emulators
```

In a second terminal:

```powershell
npm run dev
```

Open http://localhost:5173. Choose **Enter as guest**. On the world map, play **The Great Escape**. Walk it to the end if you can. Full steps and the controls are in `docs/LOCAL_DEVELOPMENT.md`.

| Control | Action |
| --- | --- |
| WASD or arrow keys | Move |
| E or Space | Use the nearest person, terminal, door, or gate |
| On a narrow window | On-screen stick to move, **Use** for the same action as E |

Then run the checks. They do not need the emulators.

```powershell
npm test
npm run typecheck
```

Write down anything that failed and show the employer before you change code.

### While you play, notice these five things

1. A character talks in short lines, then has a shorter line if you talk again.
2. A lesson can be wrong. The game tells you, and it does not pay you for a miss.
3. A door opens because you finished a lesson or because you are carrying a tool.
4. The balance changes after the action is accepted. Refreshing the page brings the save back.
5. The ending calls the rank an educational rank, and the POL simulated teaching money.

That is the pattern for your chapter.

## 3. Second session: learn the subject

Use https://breakingfreeworld.com. Read the home page and the education page. Also open the Educational Disclaimer and the Reward and Risk Disclaimer from the footer.

Make notes in your own words. Five bullets is enough:

- who the education is for
- which learning area your chapter uses
- three words a beginner would need explained
- the sentence you will show about simulated POL
- the sentence you will show about the educational rank

Do not copy paragraphs from the site into the game. Do not use shop or download pages as sources for dialogue. Do not write prices, fees, or real-money amounts into the game.

Suggested pages:

| Page | Use it for |
| --- | --- |
| https://breakingfreeworld.com | Who the learner is, and the tone |
| https://breakingfreeworld.com/education | Financial literacy, blockchain and DeFi, Polygon and POL, wallet security, and the other learning areas |
| Educational Disclaimer, linked in the footer | How to talk about teaching without making promises |
| Reward and Risk Disclaimer, linked in the footer | How to talk about rewards with care |

## 4. Choose a chapter and form the group

Work in groups of 2 or 3. Each group owns one chapter. Take the next free chapter in this order so the class builds the path from the start:

| Order | Game id | Chapter | Take this if you want to learn… |
| --- | --- | --- | --- |
| 1 | `open-ledger` | 2 — The Open Ledger | Public records and what can be shared |
| 2 | `keyforge-citadel` | 3 — Keyforge Citadel | Keys and custody |
| 3 | `consensus-reef` | 4 — Consensus Reef | How a network agrees |
| 4 | `practice-market` | 5 — The Practice Market | A practice exchange inside this game |
| 5 | `node-runners` | 6 — Node Runners | Nodes, and leadership without holding someone’s key |
| 6 | `seed-vault` | 7 — Seed Vault | Backup phrases |
| 7 | `bridge-of-trust` | 8 — Bridge of Trust | Moving simulated value, and the trust that adds |
| 8 | `governance-spire` | 9 — Governance Spire | Group decisions |
| 9 | `cold-storage` | 10 — Cold Storage | Offline care of a fictional key |
| 10 | `public-square` | 11 — The Public Square | Spotting hype and a request for a key |
| 11 | `free-horizon` | 12 — Free Horizon | A closing review of the path |

If your class has more groups than remaining chapters, two groups may design the same chapter on two branches. The employer will keep one. If your class has fewer groups, start at the top of the table and stop when every group has one chapter. Later groups, or a second rotation, take the next row.

### Group record

Copy this into your notes.

```text
Group name:
Students:
Chapter title:
Game id:
Branch name: chapter/<game-id>
Employer agreed the chapter on:
```

Create the branch when you are ready to code:

```powershell
git checkout -b chapter/open-ledger
```

Use your own game id.

## 5. Split the tasks

A group of three uses three leads. A pair uses the combined column. Everyone plays the chapter and everyone can edit, but one person is responsible for each area so work does not stall.

| Lead | Group of 3 | Pair (two people) | Done when |
| --- | --- | --- | --- |
| Lesson | Student A | Student A | The one-page design is agreed. Dialogue, questions, right answers, hint, rank sentence, and POL sentence are written in `packages/shared`. |
| World | Student B | Student B | Four rooms, doors, and three characters can be walked in Phaser. A closed door opens after the lesson flag. Keyboard and on-screen Use both work. |
| Rules | Student C | Student A, after the words are drafted | Wrong answer, right answer, one-time reward, and rank are covered by tests. The API saves them. The browser only sends the action. |
| Playtest | All | All | The playtest script in the specification is filled in, including a refresh and a Chapter 1 check. |

### First week task list

Tick these in order. Do not start the later build tasks until the design is agreed.

**Together**

- [ ] The game runs locally and Chapter 1 has been played
- [ ] `npm test` and `npm run typecheck` pass on a clean checkout
- [ ] The group record above is filled in
- [ ] Everyone has read the client requirements and the specification
- [ ] Notes from breakingfreeworld.com are written in your own words

**Lesson lead**

- [ ] One sentence: what the player can explain after the chapter
- [ ] Four room names and what the player does in each
- [ ] Three characters: name, role, room, what they teach
- [ ] The lesson questions and the correct answers
- [ ] The hint after a wrong answer
- [ ] The rank line and the simulated-POL line
- [ ] A check that no prices or real-money amounts appear

**World lead**

- [ ] A sketch of the four rooms and the doors between them
- [ ] Which door starts closed, and what opens it
- [ ] Where each character stands
- [ ] A look through `packages/shared/src/world.ts` and `packages/game-engine/src/PrisonWorld.ts` so the sketch uses the same room size and door pattern

**Rules lead**

- [ ] A list of flags the chapter needs, starting all false
- [ ] What the one-time reward is, agreed with the employer as a small simulated POL amount
- [ ] Which tool, if any, is added to the pack
- [ ] The test names you will write, copied from the style of `packages/shared/src/rules.test.ts`
- [ ] Confirmation that Chapter 1’s save will be left intact, using the save model in the specification

**Together again**

- [ ] The one-page design below is shown to the employer
- [ ] The employer has agreed it, or has written changes you have applied
- [ ] The branch `chapter/<game-id>` exists
- [ ] You build in the order in the specification, section 5: registry and content, tests, API, scene, web, copy pass

## 6. One-page chapter design

Fill this in before you build. One page. Show it to the employer.

```text
Chapter:
Game id:
Group:

Learning aim (one sentence):

Room 1:
Room 2:
Room 3:
Room 4:
Door that starts closed:
What opens it:

Character 1 (name, role, teaches):
Character 2:
Character 3:

Lesson type (three questions, or one ordering task):
Question or steps:
Correct answer:
Hint:

One-time simulated POL reward (number agreed with the employer):
Tool, if any:
Final action:
Rank line the player will see:
POL line the player will see:

Files we expect to add:
Files we expect to edit:
How we will prove Chapter 1 still works:
```

Keep the reward as a number of simulated POL only. Leave real-money amounts off this page.

## 7. How to build without blocking each other

After the design is agreed:

1. The rules lead adds the chapter’s types, grader, and tests in `packages/shared`. The tests can fail until the grader exists, then they should pass. This work does not need art.
2. The lesson lead drops the agreed dialogue and questions into those shared files and reads them back in a unit test or a temporary log.
3. The world lead builds the rooms against the flag names from the design. Use placeholder dialogue until step 2 lands.
4. Meet daily for ten minutes. Each person says what they finished, what they will do next, and what is blocking them.
5. Merge inside the group only when `npm test` passes.
6. Wire the API and the Play button when the grader and the rooms both exist.
7. Play the whole chapter together. Fix defects before you ask for review.

If two people need the same file, the person whose lead owns that file makes the edit. The other person reviews it.

### Where to copy from

| You are adding | Start by reading |
| --- | --- |
| The chapter on the world map | `packages/shared/src/games.ts` and `apps/web/src/world/WorldPage.tsx` |
| Rooms and doors | `packages/shared/src/world.ts` |
| Character lines | `packages/shared/src/dialogue.ts` |
| A marked lesson | `packages/shared/src/puzzles.ts` |
| A reward that happens once | `packages/shared/src/state.ts` and `packages/shared/src/economy.ts` |
| A test of a full play | `packages/shared/src/rules.test.ts` |
| The action URL | `apps/api/src/app.ts` |
| The play screen | `apps/web/src/game/PlayPage.tsx` |
| The moving character | `packages/game-engine/src/PrisonWorld.ts` |

Search the repository for `prison-break` before you invent a new path. Follow that path for your own game id.

## 8. Daily log

Copy one block per day your group works.

```text
Date:
Present:
Chapter:

Finished today:
Next:
Blocked:

Tests run (npm test / typecheck / playtest):
Chapter 1 still playable (yes / not checked):
```

## 9. Playtest log

Use the script in the specification, section 8. Write the result here.

```text
Date:
Build / branch:
Tester:

Guest can open the chapter from the world map:
Walked all rooms on keyboard:
Walked all rooms with on-screen controls:
Wrong answer left the balance unchanged:
Right answer paid once and opened the door:
Second success did not pay again:
Rank screen shows the educational rank:
POL line says the balance stays in the game:
No prices or real-money amounts on screen:
Refresh restored the save:
Chapter 1 still loads:

Defects:
```

A defect is a behaviour that misses the definition of done. Write what you did, what you expected, and what happened.

## 10. Review with the employer

Ask for review when the definition of done in the specification is true. Bring:

- the branch name
- the one-page design
- the playtest log
- the result of `npm test` and `npm run typecheck`

Be ready to play the chapter from a guest login while the employer watches, including one wrong answer and one refresh.

## 11. Working agreement

- Be kind in review. Comment on the chapter, the lesson, and the code.
- Ask before you rewrite someone else’s scene or dialogue.
- Keep Chapter 1 playable on your branch.
- Keep secrets fictional. Never type a real wallet, a real recovery phrase, or a classmate’s password into the game or into chat.
- Keep prices out. Simulated POL amounts are agreed with the employer and written as game numbers only.
- If a file contains a credential or a `.env` secret, leave it out of commits.
- Commit only when your group means to save work. Use a sentence that says why, for example `Add Open Ledger lesson grading so a wrong answer cannot pay.`

## 12. If you get stuck

| Stuck on | Try this |
| --- | --- |
| The sign-in cannot reach Firebase | The emulator terminal is not running, or port 9099 is in use. See `docs/LOCAL_DEVELOPMENT.md`. |
| The world map says the save server is unavailable | Start `npm run emulators`, then `npm run dev`. |
| You do not know if a reward belongs in the scene | It belongs in `packages/shared`, applied by the API. The scene waits for the save. |
| You want a real wallet or a live price | That is outside this placement. Teach the idea with simulated POL and fictional lesson values. |
| Two groups edited the profile | Stop and show the employer. One group owns the empty chapter-slot change. |
| The words sound like an advert or a price list | Read your learning aim again and rewrite in one short teaching sentence. |

Show the employer a blocker that lasts more than half a day. Bring what you tried.
