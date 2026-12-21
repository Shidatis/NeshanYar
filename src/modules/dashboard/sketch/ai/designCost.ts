type DesignUsage = {
  input_tokens: number;
  output_tokens: number;
  input_tokens_details?: {
    cached_tokens?: number;
    cache_write_tokens?: number;
    cache_write_tokens_details?: {
      ttl_12h_tokens?: number;
      ttl_30m_tokens?: number;
    };
  };
  output_tokens_details?: { reasoning_tokens?: number };
};

// Standard text pricing: https://developers.openai.com/api/docs/models/gpt-6.1-terra
export function designCostHeaders(result: {
  id?: string;
  model?: string;
  usage?: DesignUsage | null;
}): Record<string, string> {
  const usage = result.usage;
  if (!usage) return {};
  const input = usage.input_tokens;
  const output = usage.output_tokens;
  const details = usage.input_tokens_details;
  const cached = details?.cached_tokens ?? 0;
  const ttl = details?.cache_write_tokens_details;
  const longWrites = ttl?.ttl_12h_tokens ?? 0;
  const writes =
    details?.cache_write_tokens ?? (ttl?.ttl_30m_tokens ?? 0) + longWrites;
  const normal = input - cached - writes;
  const shortWrites = writes - longWrites;
  if (
    ![normal, cached, shortWrites, longWrites, output].every(
      (n) => Number.isSafeInteger(n) && n >= 0,
    )
  )
    return {};
  // Integer hundredths of a microdollar. Reasoning is already included in output.
  const inputUnits =
    normal * 100 + cached * 5 + shortWrites * 125 + longWrites * 250;
  const units =
    inputUnits * (input > 272000 ? 2 : 1) +
    output * (input > 272000 ? 750 : 500);
  const report = {
    responseId: result.id,
    model: result.model ?? "gpt-6.1-terra",
    inputTokens: input,
    cachedTokens: cached,
    cacheWriteTokens: writes,
    cacheWrite12hTokens: longWrites,
    outputTokens: output,
    reasoningTokens: usage.output_tokens_details?.reasoning_tokens,
    totalTokens: input + output,
    estimatedCostUsd: units / 1e8,
    cacheWriteReported: details?.cache_write_tokens != null || ttl != null,
  };
  return { "X-Design-Cost": encodeURIComponent(JSON.stringify(report)) };
}
