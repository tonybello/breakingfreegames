# Firebase

This repository has its own Firebase configuration. It is the development project id `breaking-free-games-dev`.

| Product | Local use |
| --- | --- |
| Authentication | Email/password and anonymous guest accounts for this game only |
| Firestore | One profile document per player, written by the API |
| Storage | Client and Admin SDK are configured. Game 1 generates art in the scene and does not upload files. Client writes are denied. |
| Hosting | Serves `apps/web/dist` when you later deploy |
| Cloud Run | `Dockerfile` builds the API. Hosting rewrites `/api/**` to the service named in `firebase.json` |

Emulator ports are Auth `9099`, Firestore `8080`, Storage `9199`, and UI `4000`. `USE_EMULATORS=true` makes the API set the emulator host variables before the Admin SDK starts. The web client connects to those same ports when `VITE_USE_EMULATORS=true`.

## Rules

`firestore.rules` lets a signed-in player read `users/{their uid}` and rejects creates, updates, and deletes. The API uses the Admin SDK, which bypasses those rules, and only writes profiles produced by `applyIntent()`.

`storage.rules` rejects client writes. A future cosmetic upload should go through the API, not an open client rule.

## Production

Create a new Firebase project for Breaking Free World. Do not reuse a Breaking Free or marketplace project. Replace `breaking-free-games-dev` in `.firebaserc`, `apps/web/.env.production` (you create this at deploy time), and the API environment. Provide real web config values. Leave emulator variables unset. Deploy hosting from `apps/web/dist` and the API image to Cloud Run, then confirm the rewrite region in `firebase.json`.

The checked-in web config uses the public demo API key `demo-api-key`. That is an emulator convention, not a secret, and it is not a production key.
