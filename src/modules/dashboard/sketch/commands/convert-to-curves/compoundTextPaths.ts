import svgpath from "svgpath";

/** Keep consecutive equally painted glyph contours in one compound path.
 * Absolute commands make each original path independent of the preceding endpoint.
 * No boolean union: holes, dots and original curve geometry are preserved.
 */
export function compoundTextPaths<T extends {
  d: string;
  fill?: string | null;
  fillRule?: "nonzero" | "evenodd";
  role?: string;
}>(paths: readonly T[]): T[] {
  const result: T[] = [];
  for (const path of paths) {
    const parsed = svgpath(path.d);
    const error = (parsed as typeof parsed & { err?: string }).err;
    if (error) throw new Error(error);
    const d = parsed.abs().toString();
    const previous = result[result.length - 1];
    if (
      previous &&
      (previous.fill ?? "none") === (path.fill ?? "none") &&
      (previous.fillRule ?? "nonzero") === "nonzero" &&
      (path.fillRule ?? "nonzero") === "nonzero"
    ) {
      previous.d += " " + d;
      previous.role = undefined;
    } else {
      result.push({ ...path, d });
    }
  }
  return result;
}
