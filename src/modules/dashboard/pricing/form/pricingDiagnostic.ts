type PricingError = {
  message?: string;
  body?: {
    nesting?: {
      response?: { error?: { message?: string; details?: { debugSvg?: unknown } } };
    };
  };
};

export function readPricingDiagnostic(error: unknown) {
  const failure = error as PricingError | null;
  const nested = failure?.body?.nesting?.response?.error;
  const svg = nested?.details?.debugSvg;
  if (typeof svg !== "string" || !/^<svg(?:\s|>)/i.test(svg.trim())) return null;
  const message = [nested?.message, failure?.message].find(
    (value) => typeof value === "string" && value.trim(),
  );
  return { svg: svg.trim(), message: message || "محاسبهٔ قیمت انجام نشد." };
}
