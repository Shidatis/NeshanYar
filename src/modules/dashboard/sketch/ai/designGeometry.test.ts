import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { DOMParser, XMLSerializer } from "@xmldom/xmldom";
import { afterEach, expect, it, vi } from "vitest";
import { generateSign } from "./generateSign";

vi.mock("./designChecks", () => ({ CHECK_AI_DESIGN_DIMENSIONS_AND_GEOMETRY: true }));

vi.mock("st/lib/auth", () => ({
  getAuthStrategy: () => ({ getRequestAuth: () => ({ headers: {} }) }),
}));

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
    vi.fn(async () => Response.json({ data: { svg: wrap(body) } })),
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

it("reads the 3000 x 1200 mm dairy sign from the API envelope", async () => {
  vi.stubGlobal("window", { paper });
  vi.stubGlobal("DOMParser", DOMParser);
  vi.stubGlobal("XMLSerializer", XMLSerializer);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="3000mm" height="1200mm" viewBox="0 0 3000 1200">
  <g id="dairy-illustration">
    <path d="M 389 365 H 581 V 430 C 581 475 655 490 655 550 V 817 C 655 862 625 890 580 890 H 390 C 345 890 315 862 315 817 V 550 C 315 490 389 475 389 430 Z" fill="#F4FAFD" stroke="#48A1CE" stroke-width="18" stroke-linejoin="round"/>
    <rect x="375" y="315" width="220" height="58" rx="20" fill="#48A1CE"/>
    <path d="M 334 670 C 410 635 472 708 548 675 C 580 661 609 659 636 669 V 810 C 636 848 614 870 577 870 H 393 C 356 870 334 848 334 810 Z" fill="#48A1CE"/>
    <path d="M 362 561 C 407 535 449 542 485 558" fill="none" stroke="#B9E1F2" stroke-width="16" stroke-linecap="round"/>
    <rect x="278" y="920" width="414" height="14" rx="7" fill="#48A1CE"/>
  </g>
  <g id="business-name">
    <text x="2690" y="681" font-family="Vazir" font-size="330" font-weight="bold" fill="#173E54" direction="rtl" text-anchor="start">لبنیات احمدی</text>
  </g>
  <g id="accent-rules">
    <rect x="850" y="775" width="1840" height="18" rx="9" fill="#48A1CE"/>
    <rect x="850" y="818" width="620" height="10" rx="5" fill="#B9E1F2"/>
    <rect x="2320" y="370" width="370" height="12" rx="6" fill="#48A1CE"/>
    <circle cx="2275" cy="376" r="6" fill="#48A1CE"/>
  </g>
</svg>`;
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({
    data: { svg, widthMm: 3000, heightMm: 1200 }, meta: {},
  })));
  const result = await generateSign({
    widthCm: 300, heightCm: 120, businessName: "لبنیات احمدی",
    businessNote: "لبنیات تازه", primaryColor: "#48a1ce", logoDescription: null,
  }, new AbortController().signal);
  expect(result).toBe(svg);
});
