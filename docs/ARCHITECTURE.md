# Architecture

Breaking Free World is a monorepo with one playable game and eleven reserved chapter slots. The slots live in `packages/shared/src/games.ts`. Adding a later game means a new id in that registry, a save shape, and a scene. Multiplayer is marked `reserved` on every chapter. `openMultiplayerSession()` throws and does not create a room.

## Runtime

```text
Browser
  React shell (auth, HUD, puzzles, wallet)
  Phaser scene (movement, rooms, collisions)
        |  Firebase Auth ID token
        v
Express API
  verifies the token
  runs applyIntent()
  writes users/{uid} with the Admin SDK
        |
        v
Firestore
```

The browser subscribes to its own user document so a saved position and balance show up after the API write. Security rules reject client writes. A modified client cannot set an arbitrary balance: there is no such action. Rewards, prices, and puzzle answers are fixed in `packages/shared`.

Position is reported by the client and checked against the current room. It is not a competitive anti-cheat system. That is acceptable because the balance is simulated and every reward is one-time and server-priced.

## Save shape

`users/{uid}` stores a `UserProfile`:

- `platform: "breaking-free-games"`
- `authSource: "firebase"`
- `memberLink`, `realWalletLink`, and `affiliateLink`, always `null` in this version
- `save.wallet.kind: "simulated"` and `save.wallet.asset: "POL_SIM"`
- `save.educationalLevel`, which is `0` or `1` for this game only

`parseUserProfile()` rejects a document whose links are anything other than `null` or whose wallet is not simulated POL. The reducer checks that the live ledger plus `wallet.window.archivedNet` matches the balance, and that Level 1 exists only together with the Visionary achievement.

The live ledger on `users/{uid}` stays at 24 rows. Older rows are written to `users/{uid}/ledger/{entryId}` in the same transaction, and their ids and net stay in `wallet.window`. A save written before paging has no window; the parser treats that as an empty window, so existing balances still load. Replaying a lesson does not create another POL row.

## Modules

| Module | May do | Must not do |
| --- | --- | --- |
| `packages/shared` | Rules, content, disabled integration contracts | Network calls, real keys, membership writes |
| `packages/game-engine` | Draw and move | Grant POL or achievements |
| `apps/web` | Present the game and send intents | Write Firestore balances |
| `apps/api` | Verify auth and commit intents | Call Breaking Free, a chain, or the marketplace |
| `packages/firebase-config` | Initialize this platform's Firebase app | Reuse another product's credentials |

Game accounts are Firebase Auth users of this project only. Guest play uses anonymous auth. Email accounts ask for a display name and a password of at least 8 characters.
