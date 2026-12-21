import { afterEach, describe, expect, it, vi } from "vitest";
import { webcrypto } from "node:crypto";
import { createSketchId } from "./createSketchId";

afterEach(() => vi.unstubAllGlobals());

describe("createSketchId", () => {
  it("uses native randomUUID when available", () => {
    const randomUUID = vi.fn(() => "native-id");
    vi.stubGlobal("crypto", { randomUUID });
    expect(createSketchId()).toBe("native-id");
    expect(randomUUID).toHaveBeenCalledOnce();
  });

  it("sets UUID version and variant when randomUUID is unavailable", () => {
    vi.stubGlobal("crypto", {
      getRandomValues: (bytes: Uint8Array) => bytes.fill(255),
    });
    expect(createSketchId()).toBe("ffffffff-ffff-4fff-bfff-ffffffffffff");
  });

  it("generates distinct UUIDs with only getRandomValues, as on HTTP", () => {
    vi.stubGlobal("crypto", {
      getRandomValues: webcrypto.getRandomValues.bind(webcrypto),
    });
    const ids = Array.from({ length: 1000 }, () => createSketchId());
    expect(new Set(ids).size).toBe(1000);
    for (const id of ids) {
      expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    }
  });
});
