import type { SketchSession } from "../../application/editor/SketchSession";
import type { TextItem } from "../../domain/documents";
import { editableSvgText } from "./editableSvgText";

// Recover existing assistant layers without re-importing the design or changing the stacking order.
export async function restoreAssistantText(
  session: SketchSession,
  signal: AbortSignal,
) {
  const store = session.documentStore.getState();
  const before = store.getDocument();
  const add: { item: TextItem; index: number }[] = [];
  for (const [index, layer] of before.items.entries()) {
    if (signal.aborted) return;
    if (
      layer.type !== "svg" ||
      "vectorPaths" in layer ||
      !layer.name?.startsWith("طرح دستیار") ||
      !/<text\b/.test(layer.markup) ||
      !/<g\b/.test(layer.markup)
    )
      continue;
    const item = await editableSvgText(layer);
    if (item) add.push({ item, index });
  }
  if (
    !add.length ||
    signal.aborted ||
    session.textEdit.getSnapshot() ||
    store.getDocument() !== before
  )
    return;
  store.applyChange(
    { remove: add.map(({ item }) => item.id), add },
    "نوشته‌های دستیار قابل ویرایش شدند",
  );
}
