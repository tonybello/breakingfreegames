# Breaking Free World — The Great Escape

Breaking Free World is an independent educational game platform. This repository is **not** part of the Breaking Free member app or BreakingFreeMarket.com, and it does not import or modify those systems.

Chapter 1, **The Great Escape — Prison Break**, is playable. The player walks a futuristic prison, talks to people, solves two lessons, spends simulated POL, and can earn the educational rank **Level 1 — Visionary**. That rank is stored only on this platform. It is not a Breaking Free membership level. The POL balance is a simulated teaching balance (`POL_SIM`). It cannot be withdrawn.

## Layout

```text
apps/web                 React, TypeScript, Vite, Tailwind, Phaser host
apps/api                 Express API and Cloud Run entrypoint
packages/shared          Rules, puzzles, wallet, 12-game registry, integration contracts
packages/game-engine     Phaser 3 scene and controls
packages/firebase-config Firebase client, Admin SDK, emulator hosts
```

The simulated economy is authoritative on the API. Firestore security rules allow a player to read their save and do not allow the browser to write a balance.

## Local development

You need Node.js 20 or newer and a JDK (Java 11 or newer) for the Firebase emulators.

```powershell
npm install
npm run emulators
```

In a second terminal:

```powershell
npm run dev
```

Open http://localhost:5173. Create a game account or choose **Enter as guest**. Emulator UI is at http://localhost:4000. The API listens on port 8081. Vite proxies `/api` to it.

More detail is in [docs/LOCAL_DEVELOPMENT.md](docs/LOCAL_DEVELOPMENT.md).

Placement groups building chapters 2–12 start with [docs/placement/CLIENT_REQUIREMENTS.md](docs/placement/CLIENT_REQUIREMENTS.md), [docs/placement/PROJECT_SPECIFICATION.md](docs/placement/PROJECT_SPECIFICATION.md), and [docs/placement/PROJECT_WORKBOOK.md](docs/placement/PROJECT_WORKBOOK.md). Background reading for those chapters is [breakingfreeworld.com](https://breakingfreeworld.com).

## Checks

```powershell
npm test
npm run typecheck
```

## What this version does not do

It does not link Breaking Free member accounts, read membership levels, connect real crypto wallets, call BreakingFreeMarket.com, record affiliate commissions, or upgrade memberships. Those interfaces exist and fail closed. See [docs/FUTURE_INTEGRATIONS.md](docs/FUTURE_INTEGRATIONS.md).
