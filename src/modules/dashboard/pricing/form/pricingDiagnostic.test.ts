import { expect, it } from "vitest";
import { readPricingDiagnostic } from "./pricingDiagnostic";

function failure(debugSvg: unknown) {
  const error = { code: "SELF_INTERSECTION", message: "شکل خود متقاطع است", details: { debugSvg } };
  return Object.assign(new Error("400"), { body: { nesting: { response: { error } } } });
}

it("reads the geometry service message and drawing from the API error", () => {
  const svg = "<svg xmlns='http://www.w3.org/2000/svg'><path stroke='#ff0000'/></svg>";
  expect(readPricingDiagnostic(failure(svg))).toEqual({ svg, message: "شکل خود متقاطع است" });
});

it.each([null, undefined, 1, "", "   ", "<html>error</html>"])("ignores missing or invalid diagrams %j", value => {
  expect(readPricingDiagnostic(failure(value))).toBeNull();
});

it("leaves unrelated errors alone", () => {
  expect(readPricingDiagnostic(new Error("network"))).toBeNull();
});
