import { describe, expect, it } from "vitest";

import { getFileAddressDisplay } from "./fileAddressDisplay";

describe("getFileAddressDisplay", () => {
  it("returns null for empty values", () => {
    expect(getFileAddressDisplay(null)).toBeNull();
    expect(getFileAddressDisplay(undefined)).toBeNull();
    expect(getFileAddressDisplay("")).toBeNull();
    expect(getFileAddressDisplay("   ")).toBeNull();
    expect(getFileAddressDisplay(["https://x.test/a.svg"])).toBeNull();
  });

  it("extracts the last path segment of an https URL", () => {
    expect(
      getFileAddressDisplay("https://storage.example.test/images/abc-1.svg?v=2#x"),
    ).toEqual({
      url: "https://storage.example.test/images/abc-1.svg?v=2#x",
      fileName: "abc-1.svg",
    });
  });

  it("decodes encoded names and tolerates malformed encoding", () => {
    expect(
      getFileAddressDisplay("http://h.test/%D8%B7%D8%B1%D8%AD.svg")?.fileName,
    ).toBe("طرح.svg");
    expect(getFileAddressDisplay("https://h.test/bad%E0%A4%A.svg")?.fileName).toBe(
      "bad%E0%A4%A.svg",
    );
  });

  it("never links non-http protocols", () => {
    expect(getFileAddressDisplay("javascript:alert(1)")?.url).toBeNull();
    expect(getFileAddressDisplay("data:image/svg+xml,<svg/>")?.url).toBeNull();
  });

  it("falls back gracefully for relative or name-less values", () => {
    expect(getFileAddressDisplay("uploads/file.svg")).toEqual({
      url: null,
      fileName: "file.svg",
    });
    expect(getFileAddressDisplay("https://h.test/")).toEqual({
      url: "https://h.test/",
      fileName: "https://h.test/",
    });
  });
});