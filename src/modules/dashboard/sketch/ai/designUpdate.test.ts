import { expect, it, vi } from "vitest";
import { designUpdate, readBackendDesign } from "./generateSign";

vi.mock("st/lib/api", () => ({ api: vi.fn() }));

it("reads the provider response ID independently of the stored design ID", () => {
  const data = { id: "design", svg: "<svg/>", usage: { responseId: "resp_test" } };
  expect(readBackendDesign({ data })).toEqual({ text: data.svg, responseId: "resp_test" });
  expect(readBackendDesign({ data: { svg: data.svg } }).responseId).toBeNull();
  expect(readBackendDesign({ text: data.svg, responseId: "resp_test" }).text).toBe(data.svg);
  expect(readBackendDesign({ _rawText: data.svg }).text).toBe(data.svg);
  expect(() => readBackendDesign({ data: {} })).toThrow("SVG");
});

it("only includes changed fields and explicit instructions", () => {
  const input = {
    widthCm: 300, heightCm: 100, businessName: "آرین", businessNote: "فروشگاه",
    primaryColor: null, logoDescription: null,
  };
  const previous = { id: "resp_test", brief: {
    widthMm: 3000, heightMm: 1000, businessName: "آرین",
    businessDescription: "فروشگاه", primaryColor: null, generateLogo: false,
  } };
  expect(designUpdate(input, previous, "  ")).toBe("");
  expect(designUpdate(input, previous, "وسط چین")).toBe("وسط چین");
  expect(designUpdate({ ...input, widthCm: 350 }, previous, "وسط چین"))
    .toBe('{"widthMm":3500}\nوسط چین');
});
