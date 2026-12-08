import type { OperationContext, OperationDefinition } from "../../registry/OperationRegistry.types";
import { expandGroupSelection, getSelectionRoots } from "../../domain/groups/groupTree";
import { reorderItemsOperation } from "../reorder-items/definition";

export const arrangeCommands = [
  { id: "front", label: "روی همه" },
  { id: "forward", label: "یک پله بالاتر" },
  { id: "backward", label: "یک پله پایین‌تر" },
  { id: "back", label: "پشت همه" },
] as const;
export type ArrangeMode = typeof arrangeCommands[number]["id"];

function buildChange(context: OperationContext, mode: unknown) {
  if (!arrangeCommands.some(command => command.id === mode)) return null;
  const items = context.document.items;
  const roots = getSelectionRoots(items, context.selectedIds);
  if (!roots.length) return null;
  const selected = new Set(roots.map(item => item.id));
  const parents = new Set(roots.map(item => item.parentId ?? null));
  const order = items.map(item => item.id);
  // Reorder sibling subtrees atomically, retaining group membership and geometry.
  for (const parent of parents) {
    const siblings = items.filter(item => (item.parentId ?? null) === parent);
    let next = [...siblings];
    if (mode === "front" || mode === "back") {
      const moving = next.filter(item => selected.has(item.id));
      const rest = next.filter(item => !selected.has(item.id));
      next = mode === "front" ? [...rest, ...moving] : [...moving, ...rest];
    } else if (mode === "forward") {
      for (let i = next.length - 2; i >= 0; i--) {
        if (selected.has(next[i].id) && !selected.has(next[i + 1].id)) {
          [next[i], next[i + 1]] = [next[i + 1], next[i]];
        }
      }
    } else {
      for (let i = 1; i < next.length; i++) {
        if (selected.has(next[i].id) && !selected.has(next[i - 1].id)) {
          [next[i], next[i - 1]] = [next[i - 1], next[i]];
        }
      }
    }
    if (next.every((item, index) => item === siblings[index])) continue;
    const blocks = new Map(siblings.map(item => [item.id, expandGroupSelection(items, [item.id])]));
    const ids = next.flatMap(item => blocks.get(item.id)!);
    const affected = new Set(ids);
    let index = 0;
    for (let i = 0; i < order.length; i++) {
      if (affected.has(order[i])) order[i] = ids[index++];
    }
  }
  return reorderItemsOperation.buildChange(context, { ids: order });
}

export const arrangeSelectionOperation: OperationDefinition = {
  id: "arrange-selection",
  label: "ترتیب قرارگیری",
  buildChange,
  canExecute: (context, mode) => buildChange(context, mode) !== null,
};
