# Future integrations

These boundaries are reserved. None of them run. Calling one returns HTTP 501 with `realFundsAccessed: false`, `membershipChanged: false`, and `simulatedEconomyUntouched: true`. The TypeScript bridges in `packages/shared/src/integrations.ts` throw `IntegrationDisabledError` before they could do any work. They do not contain network clients, addresses, or keys.

The game wallet cannot be added to a real balance. Its type is `SimulatedWallet` with `kind: "simulated"` and `asset: "POL_SIM"`. Profile fields `memberLink`, `realWalletLink`, and `affiliateLink` are the literal type `null`. A stored document that sets any of them is rejected by the parser.

## Reserved interfaces

| Id | Later responsibility | Required shape when it is built |
| --- | --- | --- |
| `member-auth` | Let a player optionally prove a Breaking Free member login | Server-side verification of a member token the player chose to submit. Never implicit. Never a replacement for the game's own Firebase account. |
| `membership-levels` | Read a membership tier | A separate snapshot type. It must not be written into `educationalLevel`. |
| `real-wallets` | See whether a real wallet is linked | Status only unless a later design explicitly moves value. This game's reducer must keep using `POL_SIM`. |
| `marketplace` | Talk to BreakingFreeMarket.com | A server-side client with its own credentials. The practice-market chapter slot is not that site. |
| `affiliate-commissions` | Record a marketplace commission | A ledger that is not the simulated POL ledger. |
| `membership-upgrades` | Decide whether play makes someone eligible for a membership change | An evaluation object. It must not apply a change inside this game save. |

`multiplayer` is a platform feature, not one of those six links. It is also disabled. No session id is issued.

## Rules for a future implementation

- Run the call on the API, after this platform's Firebase ID token is verified.
- Ask the player to connect, and store that consent separately from the simulated save.
- Keep simulated POL, educational ranks, real balances, and membership tiers in different types so they cannot be summed or substituted.
- Fail closed if the other system is down. Do not grant simulated rewards because a membership lookup failed, and do not grant a membership because a puzzle succeeded.
- Do not import those systems into the Phaser scene.
