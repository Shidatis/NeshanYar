import { describe, expect, it, vi } from "vitest";

import {
  MissingCalculationIdError,
  omitUpdateSaveFields,
  resolvePricingSubmitMode,
  runPricingSubmit,
  type PricingCalculationPayload,
} from "./PricingSubmit";
import { buildPricingSaveFields } from "./PricingSaveTarget.payload";
import type { PricingResultResponse } from "./result/PricingResult.types";

// همه درخواست‌ها mock هستند؛ هیچ API واقعی صدا زده نمی‌شود
// payload کامل با saveTarget و شناسه‌های اصلی؛ باید دست‌نخورده به محاسبه برسد
const payload = {
  title: "t",
  category: "RingIron",
  saveTarget: "proforma",
  proformaId: "p1",
  salesOpportunityId: null,
  projectId: null,
} as unknown as PricingCalculationPayload;
const payloadSnapshot = structuredClone(payload);

const calcResponse = (id: unknown, proformaId?: string | null) =>
  ({
    data: { id, ...(proformaId !== undefined ? { proformaId } : {}) },
    meta: {},
  }) as unknown as PricingResultResponse;

describe("resolvePricingSubmitMode", () => {
  it("create when itemId is empty", () => {
    expect(resolvePricingSubmitMode({ source: "performa", proformaId: "p1", salesOpportunityId: "o1" })).toEqual({
      kind: "create",
    });
    expect(
      resolvePricingSubmitMode({ source: "performa", proformaId: "p1", salesOpportunityId: "o1", itemId: "  " }),
    ).toEqual({ kind: "create" });
  });

  it("allows create without a sales opportunity", () => {
    expect(resolvePricingSubmitMode({})).toEqual({ kind: "create" });
    expect(resolvePricingSubmitMode({ salesOpportunityId: "  " })).toEqual({
      kind: "create",
    });
    expect(resolvePricingSubmitMode({ salesOpportunityId: "o1" })).toEqual({
      kind: "create",
    });
    expect(
      resolvePricingSubmitMode({
        source: "opportunity",
        salesOpportunityId: "o1",
      }),
    ).toEqual({ kind: "create" });
  });

  it("allows performa pricing without a sales opportunity", () => {
    expect(
      resolvePricingSubmitMode({ source: "performa", proformaId: "p1" }),
    ).toEqual({ kind: "create" });
    expect(
      resolvePricingSubmitMode({
        source: "performa",
        proformaId: "p1",
        itemId: "i9",
      }),
    ).toEqual({ kind: "update", proformaId: "p1", itemId: "i9" });
  });

  it("update with distinct proforma and item ids", () => {
    expect(
      resolvePricingSubmitMode({ source: "performa", proformaId: "p1", salesOpportunityId: "o1", itemId: "i9" }),
    ).toEqual({ kind: "update", proformaId: "p1", itemId: "i9" });
  });

  it("invalid when itemId has no proforma context", () => {
    expect(
      resolvePricingSubmitMode({ source: "performa", proformaId: null, itemId: "i9" }).kind,
    ).toBe("invalid");
    expect(
      resolvePricingSubmitMode({ source: "opportunity", proformaId: "o1", itemId: "i9" }).kind,
    ).toBe("invalid");
  });
});

it("keeps both IDs when adding to an existing proforma", () => {
  expect(buildPricingSaveFields("performa", "p1", "o1")).toMatchObject({
    saveTarget: "proforma",
    proformaId: "p1",
    salesOpportunityId: "o1",
  });
});

describe("omitUpdateSaveFields", () => {
  it("forces saveTarget calculate and drops proformaId", () => {
    const result = omitUpdateSaveFields(payload);
    expect(result.saveTarget).toBe("calculate");
    expect(result).not.toHaveProperty("proformaId");
    expect(payload).toEqual(payloadSnapshot);
  });
});

describe("runPricingSubmit", () => {
  it("create: calculates once and never patches", async () => {
    const calculate = vi.fn().mockResolvedValue(calcResponse("new-1"));
    const updateItem = vi.fn();

    await expect(
      runPricingSubmit({ mode: { kind: "create" }, payload, calculate, updateItem }),
    ).resolves.toEqual({ calculationId: "new-1", proformaId: null });

    expect(calculate).toHaveBeenCalledTimes(1);
    expect(calculate).toHaveBeenCalledWith(payload);
    expect(payload).toEqual(payloadSnapshot);
    expect(updateItem).not.toHaveBeenCalled();
  });

  it("create: returns proformaId from calculate response", async () => {
    const calculate = vi
      .fn()
      .mockResolvedValue(calcResponse("new-1", "pf-99"));
    const updateItem = vi.fn();

    await expect(
      runPricingSubmit({
        mode: { kind: "create" },
        payload,
        calculate,
        updateItem,
      }),
    ).resolves.toEqual({ calculationId: "new-1", proformaId: "pf-99" });

    expect(updateItem).not.toHaveBeenCalled();
  });

  it("update: patches the existing item with only the NEW calculation id", async () => {
    const order: string[] = [];
    const calculate = vi.fn(async () => {
      order.push("calculate");
      return calcResponse("new-2");
    });
    const updateItem = vi.fn(async () => {
      order.push("patch");
    });

    await runPricingSubmit({
      mode: { kind: "update", proformaId: "p1", itemId: "i9" },
      payload,
      calculate,
      updateItem,
    });

    expect(order).toEqual(["calculate", "patch"]);
    // محاسبه همان payload اصلی را می‌گیرد (saveTarget و شناسه‌ها بدون تغییر)
    expect(calculate).toHaveBeenCalledWith(payload);
    expect((calculate.mock.calls[0] as unknown[])[0]).toBe(payload);
    expect(payload).toEqual(payloadSnapshot);
    expect(updateItem).toHaveBeenCalledTimes(1);
    // title و quantity ارسال نمی‌شوند تا بدون تغییر بمانند
    expect(updateItem).toHaveBeenCalledWith("p1", "i9", {
      priceCalculationId: "new-2",
    });
  });

  it("update: calculation failure means no patch", async () => {
    const calculate = vi.fn().mockRejectedValue(new Error("calc failed"));
    const updateItem = vi.fn();

    await expect(
      runPricingSubmit({
        mode: { kind: "update", proformaId: "p1", itemId: "i9" },
        payload,
        calculate,
        updateItem,
      }),
    ).rejects.toThrow("calc failed");

    expect(updateItem).not.toHaveBeenCalled();
  });

  it("update: missing calculation id in response means no patch", async () => {
    const updateItem = vi.fn();

    for (const id of [undefined, null, "", "  "]) {
      await expect(
        runPricingSubmit({
          mode: { kind: "update", proformaId: "p1", itemId: "i9" },
          payload,
          calculate: vi.fn().mockResolvedValue(calcResponse(id)),
          updateItem,
        }),
      ).rejects.toBeInstanceOf(MissingCalculationIdError);
    }

    expect(updateItem).not.toHaveBeenCalled();
  });

  it("update: patch failure rejects so caller does not redirect", async () => {
    const calculate = vi.fn().mockResolvedValue(calcResponse("new-3"));
    const updateItem = vi.fn().mockRejectedValue(new Error("patch failed"));
    const redirect = vi.fn();

    await runPricingSubmit({
      mode: { kind: "update", proformaId: "p1", itemId: "i9" },
      payload,
      calculate,
      updateItem,
    })
      .then(redirect)
      .catch(() => undefined);

    expect(calculate).toHaveBeenCalledTimes(1);
    expect(redirect).not.toHaveBeenCalled();
  });
});
