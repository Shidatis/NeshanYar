import { afterEach, expect, it, vi } from "vitest";
import { DOMParser } from "@xmldom/xmldom";
import { generateSign } from "./generateSign";

vi.mock("st/lib/auth", () => ({
  getAuthStrategy: () => ({ getRequestAuth: () => ({ headers: {} }) }),
}));

const input = {
  widthCm: 300,
  heightCm: 100,
  businessName: "هایپر آرین",
  businessNote: "فروشگاه مواد غذایی و میوه",
  primaryColor: null,
  logoDescription: null,
};
const svg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="3000mm" height="1000mm" viewBox="0 0 3000 1000"><text x="2700" y="500" font-size="150" font-family="Vazir" fill="#222" direction="rtl" text-anchor="start">هایپر آرین</text></svg>';

afterEach(() => {
  vi.unstubAllGlobals();
});

it.each([true, false])("posts the brief to createAiDesign with logo=%s", async (logo) => {
  vi.stubGlobal("DOMParser", DOMParser);
  const request = vi.fn(async (_url: string, _init: RequestInit) =>
    Response.json({ data: { id: "design", svg, quota: { used: 1, limit: 5, remaining: 4 } }, meta: {} }));
  vi.stubGlobal("fetch", request);
  const signal = new AbortController().signal;
  const logoDescription = "لوگوی اختصاصی با ترکیب سبد خرید و برگ";
  expect(await generateSign(logo ? { ...input, primaryColor: "#087C7C", textColor: "#fff", logoDescription } : input, signal)).toBe(svg);
  expect(request).toHaveBeenCalledTimes(1);
  const [url, init] = request.mock.calls[0];
  expect(url.endsWith("/ai-designs")).toBe(true);
  expect(init.method).toBe("POST");
  expect(init.signal).toBe(signal);
  expect(JSON.parse(String(init.body))).toEqual({
    widthMm: 3000, heightMm: 1000, businessName: "هایپر آرین",
    businessDescription: "فروشگاه مواد غذایی و میوه", generateLogo: logo,
    ...(logo ? { primaryColor: "#087C7C", textColor: "#fff", logoDescription } : {}),
  });
});

it("accepts mismatched dimensions while still rejecting unsupported SVG, server errors and cancelled results", async () => {
  vi.stubGlobal("DOMParser", DOMParser);
  const controller = new AbortController();
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(Response.json({ data: { svg: svg.replace("3000mm", "300mm") } }))
      .mockResolvedValueOnce(
        Response.json({ data: { svg: svg.replace("</svg>", "<script/></svg>") } }),
      )
      .mockResolvedValueOnce(new Response("خطای تولید", { status: 502 }))
      .mockResolvedValueOnce(Response.json({ data: { svg } })),
  );
  await expect(generateSign(input, controller.signal)).resolves.toBe(svg.replace("3000mm", "300mm"));
  await expect(generateSign(input, controller.signal)).rejects.toThrow("SVG");
  await expect(generateSign(input, controller.signal)).rejects.toThrow(
    "خطای تولید",
  );
  controller.abort();
  await expect(generateSign(input, controller.signal)).rejects.toMatchObject({
    name: "AbortError",
  });
});

it("preserves cancellation while the API request is in flight", async () => {
  const controller = new AbortController();
  vi.stubGlobal("fetch", vi.fn(async () => {
    controller.abort();
    throw controller.signal.reason;
  }));
  await expect(generateSign(input, controller.signal)).rejects.toMatchObject({
    name: "AbortError",
  });
});

it("passes self-intersecting artwork through unchanged while geometry checks are off", async () => {
  vi.stubGlobal("DOMParser", DOMParser);
  const raw = svg.replace("</svg>", '<path d="M0 0L100 100L0 100L100 0Z"/></svg>');
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ data: { svg: raw } })));
  const repair = vi.fn();
  await expect(generateSign(input, new AbortController().signal, repair)).resolves.toBe(raw);
  expect(repair).not.toHaveBeenCalled();
});

it("rejects an empty nested SVG", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ data: { svg: " " }, meta: {} })));
  await expect(generateSign(input, new AbortController().signal)).rejects.toThrow("فاقد SVG");
});
