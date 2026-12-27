import { describe, expect, it } from "vitest";
import { preferences, type AssistantOptions } from "./chat";

const options: AssistantOptions = {
  models: [
    {
      id: "gpt-6.2-sol",
      label: "GPT-6.2 Sol",
      efforts: ["low", "medium", "high"],
    },
    {
      id: "gpt-5.6-luna",
      label: "GPT-5.6 Luna",
      efforts: ["none", "low", "medium", "high"],
    },
  ],
  efforts: { none: "فوری", low: "کم", medium: "متوسط", high: "زیاد" },
  defaultModel: "gpt-5.6-luna",
  defaultEffort: "none",
};
describe("assistant options", () => {
  it("uses the server default independent of list order", () => {
    expect(preferences({ ...options, defaultEffort: "medium" })).toEqual({
      model: "gpt-5.6-luna",
      effort: "medium",
    });
  });
  it("preserves valid choices and uses the first permitted level on model change", () => {
    for (const { id, efforts } of options.models) {
      for (const effort of efforts)
        expect(preferences(options, id, effort)).toEqual({ model: id, effort });
      expect(preferences(options, id)?.effort).toBe(efforts[0]);
    }
    expect(preferences(options, "gpt-6.2-sol", "none")?.effort).toBe("low");
  });
  it("falls back to the server defaults for a removed model", () => {
    expect(preferences(options, "retired", "high")).toEqual({
      model: "gpt-5.6-luna",
      effort: "none",
    });
  });
  it("does not select a local model before the options arrive", () => {
    expect(preferences()).toBeUndefined();
    expect(preferences({ ...options, models: [] })).toBeUndefined();
  });
});
