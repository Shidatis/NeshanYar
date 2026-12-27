import { describe, expect, it } from "vitest";
import {
  canAccessReportAssistant,
  canOperatePlanFeature,
  getPlanLockReason,
  isSubscriptionExpired,
  planLockToastMessage,
} from "./planAccess";
import type { CurrentSubscription } from "./subscription.types";

const paid = (
  planCode: string,
  endsAt: string | null = "2099-01-01T00:00:00.000Z",
): CurrentSubscription => ({
  workspaceId: "ws",
  planCode,
  planTitle: planCode,
  status: "active",
  source: "paid",
  startsAt: "2026-01-01T00:00:00.000Z",
  endsAt,
  priceToman: 1,
});

describe("planAccess", () => {
  const now = Date.parse("2026-06-01T00:00:00.000Z");

  it("locks operations until subscription is ready", () => {
    expect(
      canOperatePlanFeature({
        subscription: paid("professional"),
        isReady: false,
        feature: "crm",
        now,
      }),
    ).toBe(false);
  });

  it("treats missing subscription and free plan as view-only", () => {
    expect(
      canOperatePlanFeature({
        subscription: null,
        isReady: true,
        feature: "crm",
        now,
      }),
    ).toBe(false);
    expect(
      canOperatePlanFeature({
        subscription: paid("free"),
        isReady: true,
        feature: "crm",
        now,
      }),
    ).toBe(false);
  });

  it("treats expired paid plans as view-only", () => {
    expect(isSubscriptionExpired("2026-05-01T00:00:00.000Z", now)).toBe(true);
    expect(
      canOperatePlanFeature({
        subscription: paid("advanced", "2026-05-01T00:00:00.000Z"),
        isReady: true,
        feature: "crm",
        now,
      }),
    ).toBe(false);
  });

  it("allows paid features that are not dashed and ignores quota text", () => {
    expect(
      canOperatePlanFeature({
        subscription: paid("basic"),
        isReady: true,
        feature: "pricing",
        now,
      }),
    ).toBe(true);
    expect(
      canOperatePlanFeature({
        subscription: paid("basic"),
        isReady: true,
        feature: "design",
        now,
      }),
    ).toBe(false);
    expect(
      canOperatePlanFeature({
        subscription: paid("basic"),
        isReady: true,
        feature: "sms",
        now,
      }),
    ).toBe(true);
    expect(
      canOperatePlanFeature({
        subscription: paid("advanced"),
        isReady: true,
        feature: "chat",
        now,
      }),
    ).toBe(true);
    expect(
      canOperatePlanFeature({
        subscription: paid("basic"),
        isReady: true,
        feature: "aiModel",
        now,
      }),
    ).toBe(false);
    expect(
      canOperatePlanFeature({
        subscription: paid("advanced"),
        isReady: true,
        feature: "aiModel",
        now,
      }),
    ).toBe(true);
    expect(
      canOperatePlanFeature({
        subscription: paid("professional"),
        isReady: true,
        feature: "aiModel",
        now,
      }),
    ).toBe(true);
  });

  it("reports lock reasons for toast without treating unloaded as no-access", () => {
    expect(
      getPlanLockReason({
        subscription: paid("professional"),
        isReady: false,
        feature: "crm",
        now,
      }),
    ).toBe("notReady");
    expect(
      planLockToastMessage(
        getPlanLockReason({
          subscription: paid("professional"),
          isReady: false,
          feature: "crm",
          now,
        }),
      ),
    ).toBeNull();
    expect(
      getPlanLockReason({
        subscription: paid("free"),
        isReady: true,
        feature: "crm",
        now,
      }),
    ).toBe("account");
    expect(
      getPlanLockReason({
        subscription: paid("advanced", "2026-05-01T00:00:00.000Z"),
        isReady: true,
        feature: "crm",
        now,
      }),
    ).toBe("account");
    expect(
      getPlanLockReason({
        subscription: paid("basic"),
        isReady: true,
        feature: "design",
        now,
      }),
    ).toBe("feature");
    expect(
      getPlanLockReason({
        subscription: paid("basic"),
        isReady: true,
        feature: "pricing",
        now,
      }),
    ).toBeNull();
  });

  it("does not special-case trial source", () => {
    expect(
      canOperatePlanFeature({
        subscription: { ...paid("advanced"), source: "trial" },
        isReady: true,
        feature: "design",
        now,
      }),
    ).toBe(true);
  });
});

describe("canAccessReportAssistant", () => {
  const now = Date.parse("2026-06-01T00:00:00.000Z");

  it("allows an active paid professional subscription", () => {
    expect(canAccessReportAssistant(paid("professional"), now)).toBe(true);
  });

  it("denies trial, other plans, expired, and missing subscription", () => {
    expect(
      canAccessReportAssistant(
        { ...paid("professional"), source: "trial" },
        now,
      ),
    ).toBe(false);
    expect(canAccessReportAssistant(paid("advanced"), now)).toBe(false);
    expect(canAccessReportAssistant(paid("basic"), now)).toBe(false);
    expect(
      canAccessReportAssistant(
        paid("professional", "2026-05-01T00:00:00.000Z"),
        now,
      ),
    ).toBe(false);
    expect(canAccessReportAssistant(null, now)).toBe(false);
  });
});
