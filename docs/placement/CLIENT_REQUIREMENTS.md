# Client requirements

**Client:** Tony Bello, Breaking Free Academy  
**Product:** Breaking Free World, the games in this repository  
**Audience:** T-Level students on industry placement  
**Status of the work:** Chapter 1 is finished and playable. Chapters 2 to 12 are yours to build.

This document is the client brief. It says what the employer needs and how the finished games will be judged. The technical rules are in the project specification. The day-by-day start guide is in the project workbook.

## 1. Who the client is

Breaking Free Academy teaches everyday people about money, blockchain, digital wallets, artificial intelligence, business, wellness, and digital safety. The public site for that education is:

https://breakingfreeworld.com

Use that site to understand the subjects, the plain-English tone, and the learning areas. Write original game dialogue. Do not paste pages from the site or from the Breaking Free book into the game.

The games live in this repository. They are a separate product from the Breaking Free member app and from BreakingFreeMarket.com. A player account in this game is a game account only.

## 2. What already exists

Chapter 1, **Level 1 — Visionary**, subtitle **The Great Escape — Prison Break**, is playable.

A player can:

- create a game account or enter as a guest
- walk a top-down set of rooms
- talk to characters
- complete short lessons
- earn and spend a simulated teaching balance called POL
- finish the chapter and receive an educational rank stored only in this game

Play Chapter 1 before you design anything. It is the quality bar for every later chapter.

## 3. What the client needs

Build the other eleven chapters so each one can be played from the world map, in the same way Chapter 1 can be played today.

| Chapter | Educational rank | Title | Lesson the player should be able to explain afterwards |
| --- | --- | --- | --- |
| 1 | Level 1 — Visionary | The Great Escape — Prison Break | Finished. Leave this chapter working. |
| 2 | Level 2 — Contributor | The Open Ledger | A public record can be read by everyone. A wallet address can be shown. A private key stays private. |
| 3 | Level 3 — Builder | Keyforge Citadel | A key is what lets someone approve a spend. Holding your own key and handing that key to someone else are different kinds of custody. |
| 4 | Level 4 — Master | Consensus Reef | A network accepts a record when independent checkers agree. One loud voice is not the whole network. |
| 5 | Level 5 — Advocate | The Practice Market | A market is people agreeing a value inside a simulation. Practice results stay in the game. The player can describe the risk of treating a practice result as a promise. |
| 6 | Level 6 — Leader | Node Runners | A node stores and checks the shared record. Helping other people understand is part of leadership. Holding their keys for them is not. |
| 7 | Level 7 — Architect | Seed Vault | A backup phrase restores a wallet. It belongs offline, in the player’s own care. The phrase in the game is fictional and labelled as a lesson. |
| 8 | Level 8 — Connector | Bridge of Trust | Moving a simulated balance between two practice zones adds a step and adds trust in the thing that carries it. The balance never leaves this game. |
| 9 | Level 9 — Strategist | Governance Spire | A vote is a way a group chooses. The player can spot a proposal that asks them to hand over a key or hide what the choice really does. |
| 10 | Level 10 — Elevator | Cold Storage | An offline copy of a fictional key is harder for a stranger to trick out of you than a key sitting on a connected desk. |
| 11 | Level 11 — Innovator | The Public Square | Open spaces contain useful teaching and bad claims. The player can label a claim that is education, a claim that is hype, and a claim that asks for a private key. |
| 12 | Level 12 — Legacy | Free Horizon | The player reviews the whole path in their own words and finishes the world. The closing rank is an educational record of that review. |

Each rank is an educational label inside Breaking Free World. On-screen text says that in plain language. The rank is stored only in this game.

## 4. Who the games are for

The player is a beginner. They may be an adult learner in the Breaking Free community, or a student meeting these ideas for the first time.

Write for that person:

- short sentences
- everyday words first, then the technical word
- a lesson that can be retold after one play
- controls that work on a keyboard and on a phone-sized screen

The tone on https://breakingfreeworld.com is the tone to aim for: clear, calm, and practical. The site’s learning areas — financial literacy, blockchain and DeFi, Polygon and POL, wallet security, artificial intelligence, business, wellness, critical thinking, and leadership — are the pool you draw lessons from. Your chapter brief in the table above is the lesson you must land. You may use a second idea from that list when it supports the brief.

## 5. How a chapter should feel

Match Chapter 1’s shape, with your own rooms, characters, and lesson.

A finished chapter includes:

- at least four connected rooms the player can walk
- at least three characters, each with a first conversation and a shorter repeat line
- at least one lesson the game marks right or wrong
- a door or gate that opens because the player did the lesson, or because they are carrying a chapter tool
- a simulated POL balance that can change only when the server accepts an action
- a one-time reward for a successful lesson
- a final action that awards that chapter’s educational rank
- a line on screen that the POL is simulated teaching money and stays in the game
- a line on screen that the rank is an educational rank in Breaking Free World

A wrong answer gives feedback and lets the player try again. It does not pay the reward.

A second play of the same lesson does not pay the reward again.

## 6. Rules the client will not relax

These keep learners safe and keep this product separate from other Breaking Free systems.

1. The only balance in the game is simulated POL (`POL_SIM`). It is teaching money for this platform.
2. The game never asks for a real wallet, a real recovery phrase, a real private key, a bank detail, or a password from another site.
3. Any key, address, or backup phrase shown in a chapter is fictional, obviously a lesson, and unable to open a real wallet. Follow the pattern of the fictional values already used in Chapter 1.
4. Chapter 5, The Practice Market, stays inside this game. It does not connect to BreakingFreeMarket.com and it does not place an order on any exchange.
5. Game accounts stay on this project’s Firebase login. Do not connect a Breaking Free member login.
6. Educational ranks stay in this game’s save. Do not read or change a membership.
7. Multiplayer stays switched off. Each chapter is single player.
8. The browser shows the game. The API decides rewards, tools, and ranks. A change in the web page cannot set a balance by itself.
9. Chapter 1 still completes after your work.
10. Do not put prices, fees, or real-money amounts anywhere in the chapter. Describe value with the lesson, the simulated balance, and the player’s choices.

Read the Educational Disclaimer and the Reward and Risk Disclaimer on https://breakingfreeworld.com before you write player-facing text. The games teach ideas. They are an education product.

## 7. What good looks like

The client will accept a chapter when a guest player can do all of this on a machine running the local project:

1. Sign in as a guest and see the chapter as **Play** on the world map.
2. Walk the rooms with the keyboard, and again with the on-screen controls.
3. Hear or read a lesson a beginner could repeat back.
4. Fail the lesson once, succeed once, and see the reward arrive only on success.
5. Repeat the lesson and see that the balance does not rise again.
6. Finish the chapter and see the correct educational rank, with the wording required in section 5.
7. Refresh the browser and find the same room, balance, tools, and rank, while the local emulators are still running.
8. Play Chapter 1 afterwards and still be able to finish it.
9. `npm test` and `npm run typecheck` both succeed.

The client will also read the dialogue. Copy that asks the player for real money, a real key, or a membership change will be sent back.

## 8. Out of scope for this placement

Leave these for a later version. The code already reserves them and keeps them switched off.

- real cryptocurrency and real wallets
- Breaking Free member login, membership levels, and membership changes
- BreakingFreeMarket.com, orders, and affiliate records
- multiplayer rooms
- cloud deployment
- new accounts on any service other than the local emulators

## 9. Ways of working

You will work in groups of two or three. Each group owns one chapter. Inside the group, split the work so one person leads the lesson and the words, one person leads the rooms and characters, and one person leads the rules, the save, and the tests. A pair combines the lesson role with the rules role, then both people test.

The workbook shows how to pick a chapter, split those roles, and start in the repository.

Show the employer a one-page chapter design before you build the rooms. The design names the rooms, the characters, the lesson question, the correct answer, and the final rank line. Build after that design is agreed.

Deliver on a branch named `chapter/<game-id>`, for example `chapter/open-ledger`. Chapter 1 stays playable on that branch.
