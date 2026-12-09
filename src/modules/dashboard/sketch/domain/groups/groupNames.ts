import type { SketchItem } from "../documents";

export function getGroupNames(
  items: readonly SketchItem[],
): Map<string, string> {
  const groups = items.filter((item) => item.type === "group");
  const used = new Set(
    groups.flatMap((item) => {
      const match = /^(?:گروه|Group)\s+(\d+)$/i.exec(item.name?.trim() ?? "");
      return match ? [Number(match[1])] : [];
    }),
  );
  let next = 1;
  return new Map(
    groups.map((item) => {
      const name = item.name?.trim() ?? "";
      const numbered = /^(?:گروه|Group)\s+(\d+)$/i.exec(name);
      if (numbered) return [item.id, `گروه ${numbered[1]}`];
      if (name && !/^(Group|گروه)$/i.test(name)) return [item.id, name];
      while (used.has(next)) next++;
      used.add(next);
      return [item.id, `گروه ${next++}`];
    }),
  );
}

export function nextGroupName(items: readonly SketchItem[]): string {
  const numbers = [...getGroupNames(items).values()].map((name) =>
    Number(/^گروه (\d+)$/.exec(name)?.[1] ?? 0),
  );
  return `گروه ${Math.max(0, ...numbers) + 1}`;
}
