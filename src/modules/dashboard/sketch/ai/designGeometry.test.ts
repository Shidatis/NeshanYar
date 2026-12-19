import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { DOMParser, XMLSerializer } from "@xmldom/xmldom";
import { afterEach, expect, it, vi } from "vitest";
import { generateSign } from "./generateSign";

vi.mock("../domain/text/curves/vectorRuntime", () => ({
  loadScript: async () => {},
}));
const paper = runInNewContext(
  readFileSync("public/lib/paper/paper-full.min.js", "utf8") + ";paper",
  {
    self: { navigator: { userAgent: "test" } },
    setInterval: () => 0,
    clearInterval: () => {},
  },
);
afterEach(() => {
  vi.unstubAllGlobals();
});
const wrap = (body: string) =>
  '<svg xmlns="http://www.w3.org/2000/svg" width="100mm" height="100mm" viewBox="0 0 100 100">' +
  body +
  "</svg>";
function generate(body: string, notify = vi.fn()) {
  vi.stubGlobal("window", { paper });
  vi.stubGlobal("DOMParser", DOMParser);
  vi.stubGlobal("XMLSerializer", XMLSerializer);
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(wrap(body))),
  );
  return generateSign(
    {
      widthCm: 10,
      heightCm: 10,
      businessName: "test",
      businessNote: "test",
      primaryColor: null,
      logoDescription: null,
    },
    new AbortController().signal,
    notify,
  );
}
it.each([
  '<polygon id="logo" fill="#abc" transform="translate(2 2)" points="0,0 90,90 0,90 90,0"/>',
  '<path id="logo" fill="#abc" transform="translate(2 2)" d="M0 0L90 90L0 90L90 0Z"/>',
  '<path id="logo" fill="#abc" transform="translate(2 2)" d="M0 0C40 10 50 80 90 90L0 90L90 0Z"/>',
])("repairs and rechecks %s", async (body) => {
  const notify = vi.fn();
  const result = await generate(body, notify);
  expect(notify).toHaveBeenCalledWith(1);
  expect(result).toContain('id="logo"');
  expect(result.match(/fill="#abc"/g)).toHaveLength(2);
  expect(result.match(/translate\(2 2\)/g)).toHaveLength(2);
  const fixed = result.slice(
    result.indexOf(">") + 1,
    result.lastIndexOf("</svg>"),
  );
  expect(await generate(fixed)).toBe(result);
});
it.each([
  '<path d="M0 0L80 0L80 80L0 80Z M20 20L20 40L40 40L40 20Z"/>',
  '<path fill="none" stroke="#111" d="M0 0L90 90"/><path d="M0 90L90 0" fill="none" stroke="#111"/>',
  '<polygon points="0 0 100 0 100 100 0 100"/>',
])("preserves %s", async (body) =>
  expect(await generate(body)).toBe(wrap(body)),
);
it("rejects a crossing stroke with inherited paint", async () => {
  await expect(
    generate(
      '<g fill="none" stroke="#111"><path id="cross" d="M0 0L90 90L0 90L90 0"/></g>',
    ),
  ).rejects.toThrow("cross");
});
