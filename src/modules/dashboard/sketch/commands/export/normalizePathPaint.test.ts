import { expect, it } from "vitest";
import { normalizePathPaint } from "./normalizePathPaint";

const wrap = (body: string) => `<svg><defs><style type="text/css"><![CDATA[
    .fil0 {fill:none}
    .fil5 {fill:#087C7C}
    .str2 {stroke:#ABCDEF;stroke-width:5}
]]></style></defs><g>${body}</g></svg>`;

it("reuses exported paint rules and removes direct attributes including none", () => {
  const svg = normalizePathPaint(
    wrap(
      `<path fill="#087C7C" d="M1 1L2 2Z"/><path class="fil0 str2" fill="none" stroke-linejoin="round" d="M0 0L2 2"/>`,
    ),
  );
  expect(svg).toContain('<path class="fil5" d="M1 1L2 2Z"/>');
  expect(svg).toContain('<path class="fil0 str2" stroke-linejoin="round"');
  expect(svg).not.toMatch(/<path[^>]*\s(?:fill|stroke)=/);
  expect(normalizePathPaint(svg)).toBe(svg);
});

it("registers new colors once for every path while preserving stroke width and opacity", () => {
  const svg = normalizePathPaint(
    wrap(
      `<path fill='#123456' stroke="#000000" stroke-width="8" d="M1 1"/><path class="fil0 str2" style="fill:#123456;stroke:#000000;opacity:0.5" d="M2 2"/>`,
    ),
  );
  expect(svg.match(/\.fil6 \{fill:#123456\}/g)).toHaveLength(1);
  expect(svg).toContain(".str3 {stroke:#000000;stroke-width:8}");
  expect(svg).toContain(".str4 {stroke:#000000;stroke-width:5}");
  expect(svg).toContain('class="fil6 str4" style="opacity:0.5"');
  expect(normalizePathPaint(svg)).toBe(svg);
});

it("retains gradient references in the stylesheet and leaves other shapes alone", () => {
  const svg = normalizePathPaint(
    wrap(
      '<rect fill="red"/><path class="fil5" style="fill:url(#gradient);fill-opacity:0.6;" d="M0 0Z"/>',
    ),
  );
  expect(svg).toContain(".fil6 {fill:url(#gradient)}");
  expect(svg).toContain(
    '<rect fill="red"/><path class="fil6" style="fill-opacity:0.6"',
  );
});
