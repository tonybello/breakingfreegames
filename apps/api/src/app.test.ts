import { readFileSync } from "node:fs";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { SIM_WALLET, type Intent } from "@bfg/shared";
import { createApp } from "./app.js";
import { MemoryPlayerStore } from "./playerStore.js";

function testApp() {
  return createApp({
    store: new MemoryPlayerStore(),
    authenticate: async (header) => {
      if (header === "Bearer player-1") {
        return { uid: "player-1", email: "ada@example.com", displayName: "Ada" };
      }
      return null;
    },
  });
}

async function act(app: ReturnType<typeof testApp>, intent: Intent) {
  return request(app)
    .post("/api/games/prison-break/actions")
    .set("Authorization", "Bearer player-1")
    .send(intent);
}

describe("api", () => {
  it("reports a simulated economy and the twelve-game registry", async () => {
    const app = testApp();
    const health = await request(app).get("/api/health");
    expect(health.status).toBe(200);
    expect(health.body.economy).toBe("simulated");
    expect(health.body.integrations).toBe("disabled");

    const games = await request(app).get("/api/games");
    expect(games.body.games).toHaveLength(12);
    expect(games.body.games.filter((game: { status: string }) => game.status === "playable").map((game: { id: string }) => game.id)).toEqual([
      "prison-break",
    ]);
  });

  it("requires a player and saves the visionary ending without real-wallet fields", async () => {
    const app = testApp();
    const denied = await request(app).get("/api/me");
    expect(denied.status).toBe(401);

    const me = await request(app).get("/api/me").set("Authorization", "Bearer player-1");
    expect(me.status).toBe(200);
    expect(me.body.profile.memberLink).toBeNull();
    expect(me.body.profile.realWalletLink).toBeNull();
    expect(me.body.profile.affiliateLink).toBeNull();
    expect(me.body.profile.save.wallet.balance).toBe(0);

    const steps: Intent[] = [
      { type: "talk", npcId: "nova" },
      { type: "take_book" },
      {
        type: "submit_puzzle",
        puzzleId: "vision-terminal",
        answer: { custody: "secret", control: "authorized", nature: "simulated" },
      },
      { type: "secure_wallet", privateKey: SIM_WALLET.privateKey, address: SIM_WALLET.address },
      { type: "travel", to: "yard" },
      { type: "talk", npcId: "rex" },
      { type: "collect", pickupId: "yard_cache" },
      { type: "rescue", answer: { citizenId: "lina", tiles: [0, 1, 4, 7] } },
      { type: "travel", to: "workshop" },
      { type: "talk", npcId: "quill" },
      { type: "rescue", answer: { citizenId: "omar", parts: ["frame", "lens", "switch"] } },
      { type: "craft", toolId: "signal_key" },
      { type: "travel", to: "server-core" },
      { type: "talk", npcId: "bit" },
      {
        type: "submit_puzzle",
        puzzleId: "core-sequence",
        answer: { order: ["create", "sign", "broadcast", "confirm"] },
      },
      { type: "travel", to: "outer-gate" },
      { type: "talk", npcId: "warden" },
      { type: "activate_gate" },
    ];

    let last = me;
    for (const step of steps) {
      last = await act(app, step);
      expect(last.status, JSON.stringify(last.body)).toBe(200);
    }

    expect(last.body.profile.save.educationalLevel).toBe(1);
    expect(last.body.profile.save.achievements).toContain("level1_visionary");
    expect(last.body.profile.save.achievements).toContain("software_safe");
    expect(last.body.profile.save.flags.walletSecured).toBe(true);
    expect(last.body.profile.save.achievements).toContain("power_of_two");
    expect(last.body.profile.save.wallet.balance).toBe(20);
    expect(last.body.profile.save.wallet.asset).toBe("POL_SIM");
    expect(last.body.separation).toEqual({
      memberLink: null,
      realWalletLink: null,
      affiliateLink: null,
      economy: "simulated",
      asset: "POL_SIM",
    });

    const forged = await act(app, { type: "sync_position", areaId: "outer-gate", x: 240, y: 270, balance: 9999 } as Intent);
    expect(forged.status).toBe(200);
    expect(forged.body.profile.save.wallet.balance).toBe(20);
    const missing = await request(app).post("/api/wallet").send({ balance: 9999 });
    expect(missing.status).toBe(404);
  });

  it("applies a one-time cache when two claims arrive together", async () => {
    const app = testApp();
    const steps: Intent[] = [
      { type: "talk", npcId: "nova" },
      { type: "take_book" },
      {
        type: "submit_puzzle",
        puzzleId: "vision-terminal",
        answer: { custody: "secret", control: "authorized", nature: "simulated" },
      },
      { type: "travel", to: "yard" },
    ];
    for (const step of steps) {
      expect((await act(app, step)).status).toBe(200);
    }
    const [first, second] = await Promise.all([
      act(app, { type: "collect", pickupId: "yard_cache" }),
      act(app, { type: "collect", pickupId: "yard_cache" }),
    ]);
    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    const me = await request(app).get("/api/me").set("Authorization", "Bearer player-1");
    expect(me.body.profile.save.wallet.balance).toBe(35);
    expect(me.body.profile.save.wallet.ledger.filter((entry: { id: string }) => entry.id === "yard-cache")).toHaveLength(1);
  });

  it("keeps future integrations disabled and client writes out of the rules", async () => {
    const app = testApp();
    const response = await request(app).post("/api/integrations/real-wallets").send({ address: "0xabc" });
    expect(response.status).toBe(501);
    expect(response.body.realFundsAccessed).toBe(false);
    expect(response.body.simulatedEconomyUntouched).toBe(true);
    const unknown = await request(app).post("/api/integrations/wire-transfer");
    expect(unknown.status).toBe(404);

    const root = new URL("../../../firestore.rules", import.meta.url);
    const firestore = readFileSync(root, "utf8");
    const storage = readFileSync(new URL("../../../storage.rules", import.meta.url), "utf8");
    expect(firestore).toContain("allow create, update, delete: if false");
    expect(storage).toContain("allow write: if false");
  });
});
