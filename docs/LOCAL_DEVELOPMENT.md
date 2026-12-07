# Local development

Breaking Free World runs locally against the Firebase Emulator Suite. You do not need a cloud project to play or to run the tests. The tests do not start emulators; they exercise the rules and the API with an in-memory store.

## Prerequisites

- Node.js 20 or newer (`node -v`)
- npm 10 or newer
- A JDK so the Firestore emulator can start. Java 11 and Java 21 both work. Check with `java -version`.

## First run

From the repository root:

```powershell
npm install
```

Start the emulators and leave that terminal open:

```powershell
npm run emulators
```

That starts Auth on port 9099, Firestore on port 8080, Storage on port 9199, and the emulator UI on port 4000. The project id is `breaking-free-games-dev`. It is a dedicated development id for this repository. The emulators do not need the cloud project to exist.

In a second terminal:

```powershell
npm run dev
```

- Web: http://localhost:5173
- API: http://localhost:8081
- Health check: http://localhost:8081/api/health

The web app is configured in `apps/web/.env.development` to use the emulators and to call `/api` on the same origin. Vite forwards `/api` to the API. The demo Firebase web API key in that file is only for the emulator.

## Play Chapter 1

1. Open http://localhost:5173.
2. Choose **Enter as guest**, or create a game account. This account exists only in the local Auth emulator.
3. On the world map, play **The Great Escape**.
4. In Cell Block A, talk to Nova and answer the vision terminal.
5. In the yard, collect the training cache.
6. In the workshop, talk to Quill and craft a Signal Key for 25 simulated POL.
7. In the server core, talk to Bit and order the transaction: create, sign, broadcast, confirm.
8. At the outer gate, activate it.

A correct run ends at 20 simulated POL and the **Level 1 — Visionary** achievement. Progress is written to Firestore by the API. Refresh the page and the save should still be there while the emulators are running. Stopping the emulators drops that local data.

### Controls

- Desktop: WASD or arrow keys to move. E or Space to use the nearest person, terminal, door, cache, bench, or gate. Clicking something nearby also uses it when you are close.
- Phone and narrow windows: the on-screen stick moves the character and **Use** performs the same action as E.

## Tests and production build

```powershell
npm test
npm run typecheck
npm run build
```

`npm test` does not require Java or the emulators.

## Troubleshooting

- **Sign-in says it cannot reach Firebase Auth.** The emulator terminal is not running, or port 9099 is taken.
- **The world map says the save server is unavailable.** Start `npm run emulators` first, then `npm run dev`. The API returns 503 when Firestore cannot be reached.
- **Port already in use.** Stop the other process, or change `PORT` in `apps/api/.env.development` and the Vite proxy target in `apps/web/vite.config.ts` together.
- **Emulators ask you to log in.** Use the repository script, which starts only Auth, Firestore, and Storage: `npm run emulators`.

## Cloud later

`Dockerfile` builds the API for Cloud Run. `firebase.json` points Hosting at `apps/web/dist` and rewrites `/api/**` to a Cloud Run service named `breaking-free-games-api` in `europe-west1`. Change that region before a real deploy. Production must leave `USE_EMULATORS` unset and must use a real Firebase project that is separate from any existing Breaking Free project. Do not point production environment variables at `127.0.0.1`.
