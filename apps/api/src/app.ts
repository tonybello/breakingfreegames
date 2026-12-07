import {
  applyIntent,
  disabledFeatureBody,
  FIREBASE_DEV_PROJECT_ID,
  GAMES,
  IntegrationDisabledError,
  invokeDisabledFeature,
  isDisabledFeatureId,
  parseIntent,
  type UserProfile,
} from "@bfg/shared";
import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import {
  AuthUnavailableError,
  MissingProfileError,
  SaveCorruptError,
  StoreUnavailableError,
  type PlayerIdentity,
  type PlayerStore,
} from "./playerStore.js";

export interface AppDeps {
  store: PlayerStore;
  authenticate: (header: string | undefined) => Promise<PlayerIdentity | null>;
}

function asyncRoute(handler: (req: Request, res: Response) => Promise<void>) {
  return (req: Request, res: Response, next: NextFunction) => {
    handler(req, res).catch(next);
  };
}

export function createApp(deps: AppDeps): express.Express {
  const app = express();
  app.disable("x-powered-by");
  const origins = (process.env.CORS_ORIGIN ?? "http://localhost:5173,http://127.0.0.1:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  app.use(cors({ origin: origins }));
  app.use(express.json({ limit: "16kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      service: "breaking-free-games-api",
      economy: "simulated",
      firebaseProjectId: process.env.FIREBASE_PROJECT_ID ?? FIREBASE_DEV_PROJECT_ID,
      emulators: process.env.USE_EMULATORS === "true",
      integrations: "disabled",
    });
  });

  app.get("/api/games", (_req, res) => {
    res.json({ ok: true, games: GAMES });
  });

  app.get(
    "/api/me",
    asyncRoute(async (req, res) => {
      const identity = await requireIdentity(deps, req, res);
      if (!identity) return;
      const profile = await deps.store.getOrCreate(identity, new Date().toISOString());
      res.json({ ok: true, profile });
    }),
  );

  app.post(
    "/api/games/prison-break/actions",
    asyncRoute(async (req, res) => {
      const identity = await requireIdentity(deps, req, res);
      if (!identity) return;
      const parsed = parseIntent(req.body);
      if (!parsed.ok) {
        res.status(400).json({ ok: false, error: parsed.error });
        return;
      }
      const now = new Date().toISOString();
      await deps.store.getOrCreate(identity, now);
      let outcome: ReturnType<typeof applyIntent> | undefined;
      const profile = await deps.store.modify(identity.uid, (current) => {
        outcome = applyIntent(current.save, parsed.intent, now);
        if (!outcome.ok || !outcome.changed) return current;
        return { ...current, updatedAt: now, save: outcome.state };
      });
      if (!outcome) throw new Error("Action did not run.");
      if (!outcome.ok) {
        res.status(400).json({ ok: false, error: outcome.error, profile });
        return;
      }
      res.json({ ok: true, changed: outcome.changed, profile, events: outcome.events, separation: separation(profile) });
    }),
  );

  app.all(
    "/api/integrations/:feature",
    asyncRoute(async (req, res) => {
      const feature = String(req.params.feature);
      if (!isDisabledFeatureId(feature)) {
        res.status(404).json({ ok: false, error: "Unknown integration." });
        return;
      }
      try {
        await invokeDisabledFeature(feature);
        res.status(500).json({ ok: false, error: "Integration returned without being implemented." });
      } catch (error) {
        if (error instanceof IntegrationDisabledError) {
          res.status(501).json(disabledFeatureBody(feature));
          return;
        }
        throw error;
      }
    }),
  );

  app.use("/api", (_req, res) => {
    res.status(404).json({ ok: false, error: "Unknown API route." });
  });

  app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (error instanceof SyntaxError) {
      res.status(400).json({ ok: false, error: "Invalid request." });
      return;
    }
    if (error instanceof AuthUnavailableError || error instanceof StoreUnavailableError) {
      res.status(503).json({
        ok: false,
        error: "The game server could not reach Firebase. Start the emulators with npm run emulators.",
      });
      return;
    }
    if (error instanceof SaveCorruptError) {
      res.status(500).json({ ok: false, error: "Save file could not be read." });
      return;
    }
    if (error instanceof MissingProfileError) {
      res.status(404).json({ ok: false, error: "No save file yet." });
      return;
    }
    console.error(error);
    res.status(500).json({ ok: false, error: "Unexpected server error." });
  });

  return app;
}

async function requireIdentity(deps: AppDeps, req: Request, res: Response): Promise<PlayerIdentity | null> {
  const identity = await deps.authenticate(req.header("authorization"));
  if (!identity) {
    res.status(401).json({ ok: false, error: "Sign in required." });
    return null;
  }
  return identity;
}

function separation(profile: UserProfile) {
  return {
    memberLink: profile.memberLink,
    realWalletLink: profile.realWalletLink,
    affiliateLink: profile.affiliateLink,
    economy: profile.save.wallet.kind,
    asset: profile.save.wallet.asset,
  };
}
