import { expect, it } from "vitest";
import { readPricingDiagnostic } from "./pricingDiagnostic";

function failure(debugSvg: unknown, fullDebugSvg?: unknown) {
  const error = {
    code: "SELF_INTERSECTION",
    message: "شکل خود متقاطع است",
    details: { debugSvg, fullDebugSvg },
  };
  return Object.assign(new Error("400"), {
    body: { nesting: { response: { error } } },
  });
}

it("reads the geometry service message and drawing from the API error", () => {
  const svg =
    "<svg xmlns='http://www.w3.org/2000/svg'><path stroke='#ff0000'/></svg>";
  expect(readPricingDiagnostic(failure(svg))).toEqual({
    images: [{ label: "نمای نزدیک خطا", svg }],
    message: "شکل خود متقاطع است",
  });
});

it.each([null, undefined, 1, "", "   ", "<html>error</html>"])(
  "ignores missing or invalid diagrams %j",
  (value) => {
    expect(readPricingDiagnostic(failure(value))).toBeNull();
  },
);

it("leaves unrelated errors alone", () => {
  expect(readPricingDiagnostic(new Error("network"))).toBeNull();
});

it("shows the full sign and the detail in separate diagrams", () => {
  const full = '<svg id="full"></svg>';
  const detail = '<svg id="detail"></svg>';
  expect(readPricingDiagnostic(failure(detail, full))?.images).toEqual([
    { label: "نمای کلی تابلو", svg: full },
    { label: "نمای نزدیک خطا", svg: detail },
  ]);
  expect(readPricingDiagnostic(failure(null, full))?.images).toHaveLength(1);
  expect(
    readPricingDiagnostic(failure(detail, "<html/>"))?.images,
  ).toHaveLength(1);
});

it("shows one overview followed by numbered intersections in server order", () => {
  const [a, b, c, d] = ["a", "b", "c", "d"].map((id) => `<svg id="${id}"/>`);
  const details = [
    { fullDebugSvg: a, debugSvg: b },
    { fullDebugSvg: c, debugSvg: d },
  ];
  const response = {
    errors: details.map((details) => ({ code: "SELF_INTERSECTION", details })),
  };
  const multi = readPricingDiagnostic({ body: { nesting: { response } } });
  expect(multi?.images.map((image) => image.svg)).toEqual([a, b, d]);
  expect(multi?.images.map((image) => image.label)).toEqual([
    "نمای کلی تابلو",
    "تقاطع ۱",
    "تقاطع ۲",
  ]);
  expect(readPricingDiagnostic(failure([b, d], [a, c]))?.images).toEqual(
    multi?.images,
  );
  expect(
    readPricingDiagnostic(failure([b, null, d], a))?.images.map(
      (image) => image.svg,
    ),
  ).toEqual([a, b, d]);
});
