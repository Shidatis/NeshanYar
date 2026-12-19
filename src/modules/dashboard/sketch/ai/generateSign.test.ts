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
      ? { ...input, primaryColor: "#112233", logoDescription: "سبد میوه" }
      : input;
    expect(await generateSign(options, new AbortController().signal)).toBe(svg);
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
    const brief = JSON.parse(payload.input.split("Brief:\n")[1]);
    expect(brief).toEqual({
      widthMm: 3000,
      heightMm: 1000,
      businessName: input.businessName,
      businessDescription: input.businessNote,
      primaryColor: options.primaryColor,
      generateLogo: logo,
      ...(logo ? { logoDescription: "سبد میوه" } : {}),
    });
  },
);

it("rejects a mismatched page, unsupported SVG, server errors and cancelled results", async () => {
  vi.stubGlobal("DOMParser", DOMParser);
  const controller = new AbortController();
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(new Response(svg.replace("3000mm", "300mm")))
      .mockResolvedValueOnce(
        new Response(svg.replace("</svg>", "<line/></svg>")),
      )
      .mockResolvedValueOnce(new Response("خطای تولید", { status: 502 }))
      .mockResolvedValueOnce(new Response(svg)),
  );
  await expect(generateSign(input, controller.signal)).rejects.toThrow("ابعاد");
  await expect(generateSign(input, controller.signal)).rejects.toThrow("SVG");
  await expect(generateSign(input, controller.signal)).rejects.toThrow(
    "خطای تولید",
  );
  controller.abort();
  await expect(generateSign(input, controller.signal)).rejects.toMatchObject({
    name: "AbortError",
  });
});
