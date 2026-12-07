import type { IntegrationId, ReservedFeatureId } from "./ids.js";
import { INTEGRATION_IDS, RESERVED_FEATURE_IDS } from "./ids.js";

/**
 * Secure future boundaries.
 *
 * These interfaces describe how Breaking Free World could later talk to
 * Breaking Free membership, real wallets, and BreakingFreeMarket.com.
 * This version does not call those systems. Every method fails closed.
 * Do not add network clients, private keys, seed phrases, or payout code here.
 */

export class IntegrationDisabledError extends Error {
  readonly code = "INTEGRATION_DISABLED";

  constructor(readonly feature: IntegrationId | ReservedFeatureId) {
    super(
      `${feature} is reserved and inactive. Real balances, memberships, and marketplace commissions are untouched.`,
    );
    this.name = "IntegrationDisabledError";
  }
}

export interface MemberLinkResult {
  linked: false;
  memberId: null;
}

export interface MembershipTierSnapshot {
  source: "breaking-free-member-platform";
  available: false;
  tier: null;
}

export interface RealWalletLinkStatus {
  linked: false;
  /** This version never returns an address, key, or balance. */
  address: null;
  realBalance: null;
}

export interface MarketplaceLinkStatus {
  linked: false;
  site: "BreakingFreeMarket.com";
}

export interface AffiliateStatus {
  linked: false;
  commissionRecorded: false;
}

export interface UpgradeEvaluation {
  eligible: false;
  applied: false;
  reason: "integration-disabled";
}

export interface MemberAuthBridge {
  verifyMemberToken(token: string): Promise<MemberLinkResult>;
}

export interface MembershipLevelBridge {
  readMembershipTier(memberId: string): Promise<MembershipTierSnapshot>;
}

export interface RealWalletBridge {
  getWalletLinkageStatus(memberId: string): Promise<RealWalletLinkStatus>;
}

export interface MarketplaceBridge {
  getMarketplaceLink(memberId: string): Promise<MarketplaceLinkStatus>;
}

export interface AffiliateBridge {
  getAffiliateStatus(memberId: string): Promise<AffiliateStatus>;
}

export interface MembershipUpgradeBridge {
  evaluateUpgrade(memberId: string): Promise<UpgradeEvaluation>;
}

function disabled(feature: IntegrationId | ReservedFeatureId): never {
  throw new IntegrationDisabledError(feature);
}

export const memberAuthBridge: MemberAuthBridge = {
  async verifyMemberToken() {
    return disabled("member-auth");
  },
};

export const membershipLevelBridge: MembershipLevelBridge = {
  async readMembershipTier() {
    return disabled("membership-levels");
  },
};

export const realWalletBridge: RealWalletBridge = {
  async getWalletLinkageStatus() {
    return disabled("real-wallets");
  },
};

export const marketplaceBridge: MarketplaceBridge = {
  async getMarketplaceLink() {
    return disabled("marketplace");
  },
};

export const affiliateBridge: AffiliateBridge = {
  async getAffiliateStatus() {
    return disabled("affiliate-commissions");
  },
};

export const membershipUpgradeBridge: MembershipUpgradeBridge = {
  async evaluateUpgrade() {
    return disabled("membership-upgrades");
  },
};

export interface MultiplayerSession {
  open: false;
  sessionId: null;
}

export async function openMultiplayerSession(): Promise<MultiplayerSession> {
  return disabled("multiplayer");
}

export function isIntegrationId(value: string): value is IntegrationId {
  return (INTEGRATION_IDS as readonly string[]).includes(value);
}

export function isDisabledFeatureId(value: string): value is IntegrationId | ReservedFeatureId {
  return isIntegrationId(value) || (RESERVED_FEATURE_IDS as readonly string[]).includes(value);
}

export async function invokeDisabledFeature(feature: IntegrationId | ReservedFeatureId): Promise<never> {
  switch (feature) {
    case "member-auth":
      await memberAuthBridge.verifyMemberToken("not-accepted");
      break;
    case "membership-levels":
      await membershipLevelBridge.readMembershipTier("not-accepted");
      break;
    case "real-wallets":
      await realWalletBridge.getWalletLinkageStatus("not-accepted");
      break;
    case "marketplace":
      await marketplaceBridge.getMarketplaceLink("not-accepted");
      break;
    case "affiliate-commissions":
      await affiliateBridge.getAffiliateStatus("not-accepted");
      break;
    case "membership-upgrades":
      await membershipUpgradeBridge.evaluateUpgrade("not-accepted");
      break;
    case "multiplayer":
      await openMultiplayerSession();
      break;
    default:
      break;
  }
  return disabled(feature);
}

export function disabledFeatureBody(feature: IntegrationId | ReservedFeatureId) {
  return {
    ok: false as const,
    code: "INTEGRATION_DISABLED" as const,
    feature,
    message: new IntegrationDisabledError(feature).message,
    simulatedEconomyUntouched: true,
    realFundsAccessed: false,
    membershipChanged: false,
  };
}
