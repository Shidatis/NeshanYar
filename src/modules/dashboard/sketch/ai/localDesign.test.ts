import { afterEach, expect, it, vi } from "vitest";
import { DOMParser } from "@xmldom/xmldom";
import { POST } from "../../../../../app/api/sketch/design/route";
import { generateSign } from "./generateSign";

const input = {
  widthCm: 300,
  heightCm: 100,
  businessName: "هایپر آرین",
  businessNote: "فروشگاه مواد غذایی",
  primaryColor: null,
  logoDescription: null,
};
const svg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="3000mm" height="1000mm" viewBox="0 0 3000 1000"><text x="2700" y="500" font-size="150" font-family="Vazir" fill="#222" direction="rtl" text-anchor="start">هایپر آرین</text></svg>';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it.each([false, true])(
  "builds the sign request through the local route, logo=%s",
  async (logo) => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("OPENAI_API_KEY", "test");
    vi.stubGlobal("DOMParser", DOMParser);
    const log = vi.spyOn(console, "info").mockImplementation(() => {});
    const provider = vi.fn().mockImplementation(() =>
      Response.json({
        status: "completed",
        id: "resp_test",
        usage: {
          input_tokens: 850,
          output_tokens: 3200,
          output_tokens_details: { reasoning_tokens: 1200 },
          input_tokens_details: logo
            ? {
                cached_tokens: 200,
                cache_write_tokens: 300,
                cache_write_tokens_details: {
                  ttl_30m_tokens: 200,
                  ttl_12h_tokens: 100,
                },
              }
            : { cached_tokens: 0, cache_write_tokens: 0 },
        },
        output: [
          { type: "message", content: [{ type: "output_text", text: svg }] },
        ],
      }),
    );
    vi.stubGlobal("fetch", (url: string, init: RequestInit) => {
      if (url !== "/api/sketch/design") return provider(url, init);
      const origin = "http://localhost:3000";
      return POST(
        new Request(origin + url, {
          ...init,
          headers: { ...init.headers, origin, host: "localhost:3000" },
        }),
      );
    });
    const accept = vi.fn();
    const options = logo
      ? { ...input, textColor: "#fff", primaryColor: "#48a1ce", logoDescription: "سبد میوه" }
      : input;
    expect(
      await generateSign(
        options,
        new AbortController().signal,
        undefined,
        true,
        { previous: null, revision: "", accept },
      ),
    ).toBe(svg);
    expect(provider).toHaveBeenCalledTimes(1);
    expect(accept).toHaveBeenCalledOnce();
    await generateSign(options, new AbortController().signal, undefined, true, {
      previous: accept.mock.calls[0][0], revision: "لوگو کوچک‌تر شود", accept,
    });
    const followup = JSON.parse(provider.mock.calls[1][1].body);
    expect(followup.previous_response_id).toBe("resp_test");
    expect(followup.input).toBe("لوگو کوچک‌تر شود");
    expect(followup).not.toHaveProperty("instructions");
    await generateSign({ ...options, widthCm: 350 }, new AbortController().signal, undefined, true, {
      previous: accept.mock.calls[1][0], revision: "", accept,
    });
    const resized = JSON.parse(provider.mock.calls[2][1].body);
    expect(JSON.parse(resized.input)).toEqual({ widthMm: 3500 });
    expect(log).toHaveBeenCalledWith(
      logo
        ? "[Design AI] Estimated USD $0.01686000"
        : "[Design AI] Estimated USD $0.01685000",
      expect.objectContaining({ responseId: "resp_test", totalTokens: 4050 }),
    );
    const payload = JSON.parse(provider.mock.calls[0][1].body);
    expect(payload).toMatchObject({
      model: "gpt-6.2-sol",
      reasoning: { effort: "medium" },
      store: true,
    });
    expect(payload.input[0].content).toContain("2D vector storefront sign");
    expect(payload.input[0].content).toContain("custom vector paths");
    expect(JSON.stringify(payload.input)).not.toMatch(/\{\{[A-Z_]+\}\}/);
    expect(payload.input[0].content).toContain("Do not underline any text.");
    expect(payload.input[0].content).not.toContain(input.businessName);
    expect(JSON.parse(payload.input[1].content)).toEqual({
      businessName: input.businessName,
      businessDescription: input.businessNote,
      widthMm: 3000,
      heightMm: 1000,
      primaryColor: options.primaryColor || null,
      textColor: logo ? "#fff" : null,
      generateLogo: logo,
      logoDescription: logo ? "سبد میوه" : null,
    });
  },
);

it.each(["production", "development"])(
  "guards the local route in %s",
  async (env) => {
    vi.stubEnv("NODE_ENV", env);
    vi.stubEnv("OPENAI_API_KEY", "test");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const response = await POST(
      new Request("http://localhost:3000/api/sketch/design", {
        method: "POST",
        headers: {
          host: "localhost:3000",
          origin:
            env === "production"
              ? "http://localhost:3000"
              : "https://external.example",
        },
        body: "{}",
      }),
    );
    expect(response.status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  },
);
it("reports a missing local key without trying the backend", async () => {
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("OPENAI_API_KEY", "");
  const fetchMock = vi.fn(async (url: string, init: RequestInit) => {
    expect(url).toBe("/api/sketch/design");
    return POST(
      new Request("http://localhost:3000" + url, {
        ...init,
        headers: {
          ...init.headers,
          host: "localhost:3000",
          origin: "http://localhost:3000",
        },
      }),
    );
  });
  vi.stubGlobal("fetch", fetchMock);
  await expect(
    generateSign(input, new AbortController().signal, undefined, true),
  ).rejects.toThrow("OPENAI_API_KEY");
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
