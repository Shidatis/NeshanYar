import svgpath from "svgpath";

// The exporter compresses glyphs to relative coordinates. Accumulated
// floating-point error can turn Z into a microscopic extra edge at a dot.
export function normalizeExportedText(svg: string): string {
  return svg.replace(
    /<g\b[^>]*\bdata-sketch-text-object=["']true["'][^>]*>[\s\S]*?<\/g>/gi,
    (group) =>
      group.replace(/<path\b[^>]*>/gi, (tag) => {
        if (/\bstroke\s*=|\bstr\d+\b/.test(tag)) return tag;
        return tag.replace(
          /(\sd=)(["'])([\s\S]*?)\2/,
          (attribute, prefix, quote, data) => {
            const path = svgpath(data);
            if ((path as typeof path & { err?: string }).err) return attribute;
            const clean = path
              .abs()
              .unshort()
              .round(6)
              .iterate((segment, _index, x, y) => {
                if (
                  (segment[0] === "L" &&
                    segment[1] === x &&
                    segment[2] === y) ||
                  (segment[0] === "H" && segment[1] === x) ||
                  (segment[0] === "V" && segment[1] === y)
                )
                  return [];
              })
              .toString();
            return prefix + quote + clean + quote;
          },
        );
      }),
  );
}
