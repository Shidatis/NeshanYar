export async function requestLocalDesign(body: string, signal: AbortSignal) {
  const response = await fetch("/api/sketch/design", {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=UTF-8" },
    body,
    signal,
  });
  const cost = response.headers.get("X-Design-Cost");
  if (cost) {
    try {
      const report = JSON.parse(decodeURIComponent(cost));
      console.info(
        `[Design AI] Estimated USD $${report.estimatedCostUsd.toFixed(8)}`,
        report,
      );
    } catch {
      console.warn("[Design AI] Invalid cost report");
    }
  }
  const text = await response.text();
  signal.throwIfAborted();
  if (!response.ok) {
    const message = response.headers
      .get("content-type")
      ?.startsWith("text/plain")
      ? text.trim().slice(0, 300)
      : "";
    throw new Error(
      response.status === 403
        ? "تولید طرح فقط روی localhost در محیط توسعه فعال است."
        : message || "تولید طرح ناموفق بود.",
    );
  }
  return { text, responseId: response.headers.get("X-Design-Response-Id") };
}
