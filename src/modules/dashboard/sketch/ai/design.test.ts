import { afterEach, expect, it, vi } from "vitest";
import { DOMParser } from "@xmldom/xmldom";
import { POST } from "../../../../../app/api/sketch/design/route";
import { designBrief, readDesignSvg } from "./design";
import type { SketchSession } from "../application/editor/SketchSession";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const request = (origin = "http://localhost:3000") =>
  new Request("http://localhost:3000/api/sketch/design", {
    method: "POST",
    headers: { host: "localhost:3000", origin },
    body: "فقط یک مستطیل آبی ساده بدون نوشته بساز",
  });

it("does not export by default or fall back from empty selection", async () => {
  const session = {
    textEdit: { getSnapshot: () => null },
    documentStore: { getState: () => ({ getDocument: () => ({}) }) },
    editorStore: { getState: () => ({ selectedIds: [] }) },
  } as unknown as SketchSession;
  expect(await designBrief(session, " test ", "none")).toBe("test");
  await expect(designBrief(session, "test", "selection")).rejects.toThrow(
    "انتخاب",
  );
});

it("rejects active content and external references", () => {
  vi.stubGlobal("DOMParser", DOMParser);
  const wrap = (content: string) =>
    '<svg xmlns="http://www.w3.org/2000/svg"><rect/>' + content + "</svg>";
  for (const content of [
    "<script/>",
    '<path onclick="x"/>',
    '<rect fill="url(https://example.org)"/>',
    "<foreignObject/>",
  ])
    expect(() => readDesignSvg(wrap(content))).toThrow();
  expect(readDesignSvg(wrap(""))).toBe(wrap(""));
});

it("accepts Persian text sizing only on text and rejects malformed values", () => {
  vi.stubGlobal("DOMParser", DOMParser);
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg"><text xml:lang="fa" font-family="B Titr, serif" direction="rtl" text-anchor="start" textLength="1810" lengthAdjust="spacingAndGlyphs">هایپر آرین</text></svg>';
  expect(readDesignSvg(svg)).toBe(svg);
  for (const invalid of ["0", "-1", "Infinity", "20%", "bad"]) {
    expect(() => readDesignSvg(svg.replace("1810", invalid))).toThrow();
  }
  expect(() =>
    readDesignSvg(svg.replace("spacingAndGlyphs", "stretch")),
  ).toThrow();
  expect(() =>
    readDesignSvg(svg.replace('xml:lang="fa"', 'xml:lang="fa;"')),
  ).toThrow();
  expect(() =>
    readDesignSvg(
      svg.replace("<text ", "<rect ").replace("</text>", "</rect>"),
    ),
  ).toThrow();
});

it("blocks production and foreign origins", async () => {
  vi.stubEnv("NODE_ENV", "production");
  expect((await POST(request())).status).toBe(403);
  vi.stubEnv("NODE_ENV", "development");
  expect((await POST(request("https://example.org"))).status).toBe(403);
});

it("only returns complete output and hides provider errors", async () => {
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("OPENAI_API_KEY", "test");
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({
        status: "completed",
        output: [
          {
            type: "message",
            content: [{ type: "output_text", text: "<svg/>" }],
          },
        ],
      }),
    )
    .mockResolvedValueOnce(Response.json({ status: "incomplete" }))
    .mockResolvedValueOnce(new Response("secret", { status: 401 }));
  vi.stubGlobal("fetch", fetchMock);
  expect(await (await POST(request())).text()).toBe("<svg/>");
  expect((await POST(request())).status).toBe(502);
  expect(await (await POST(request())).text()).not.toContain("secret");
});

it.runIf(process.env.SKETCH_LIVE_TEST === "1")(
  "checks one synthetic request",
  async () => {
    vi.stubEnv("NODE_ENV", "development");
    const result = await POST(request());
    console.log("HTTP", result.status);
    if (!result.ok) throw new Error(await result.text());
    vi.stubGlobal("DOMParser", DOMParser);
    readDesignSvg(await result.text());
  },
  100000,
);

it("accepts flat paths and polygons and rejects lines and gradient paints anywhere", () => {
  vi.stubGlobal("DOMParser", DOMParser);
  const wrap = (extra: string) =>
    '<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0L10 10" stroke="#006B54" fill="none"/><g>' +
    extra +
    "</g></svg>";
  const flat = wrap('<polygon points="0,0 1,1 0,1" fill="#abc"/>');
  expect(readDesignSvg(flat)).toBe(flat);
  for (const extra of [
    '<line x2="1"/>',
    '<polyline points="0,0 1,1"/>',
    '<defs><linearGradient id="g"/></defs>',
    '<defs><radialGradient id="g"/></defs>',
    '<text fill="url(#g)">آرین</text>',
    '<rect stroke="url(#g)"/>',
  ])
    expect(() => readDesignSvg(wrap(extra))).toThrow();
});
