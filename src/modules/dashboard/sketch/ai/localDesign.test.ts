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
    const options = logo
      ? { ...input, textColor: "#fff", primaryColor: "#48a1ce", logoDescription: "سبد میوه" }
      : input;
    expect(
      await generateSign(
        options,
        new AbortController().signal,
        undefined,
        true,
      ),
    ).toBe(svg);
    expect(provider).toHaveBeenCalledTimes(1);
    expect(log).toHaveBeenCalledWith(
      logo
        ? "[Design AI] Estimated USD $0.01686000"
        : "[Design AI] Estimated USD $0.01685000",
      expect.objectContaining({ responseId: "resp_test", totalTokens: 4050 }),
    );
    const payload = JSON.parse(provider.mock.calls[0][1].body);
    expect(payload).toMatchObject({
      model: "gpt-6.1-terra",
      reasoning: { effort: "medium" },
      store: false,
    });
    for (const rule of [
      "حروف برجسته چلنیوم و پلکسی",
      "بدون درخواست صریح، زیرخط",
      "فقط وقتی generateLogo برابر true",
      "following CPL palette",
      "primaryColor as the exact background fill",
      "textColor as the exact fill of all lettering",
      "Never create self-intersecting shapes",
      "Use editable single-line text elements",
    ]) {
      expect(payload.instructions.split(rule)).toHaveLength(2);
    }
    expect(payload.instructions).not.toContain(input.businessName);
    const colors = payload.instructions.match(/#[0-9A-F]{6}\b/g) ?? [];
    expect(colors).toHaveLength(88);
    expect(new Set(colors).size).toBe(colors.length);
    expect(colors).toEqual(expect.arrayContaining(["#000000", "#FFFFFF", "#799AD0", "#7FA898"]));
    const brief = JSON.parse(payload.input);
    expect(brief).toEqual({
      widthMm: 3000,
      heightMm: 1000,
      businessName: input.businessName,
      businessDescription: input.businessNote,
      primaryColor: options.primaryColor,
      generateLogo: logo,
      ...(logo ? { textColor: "#fff", logoDescription: "سبد میوه" } : {}),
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
