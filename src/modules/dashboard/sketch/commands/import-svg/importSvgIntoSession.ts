import { createSketchId } from "@/modules/dashboard/sketch/utils/createSketchId";
import type { SketchSession } from "../../application/editor/SketchSession";
import { assembleSvgItems } from "./svgGroups";

/**
 * Incremental SVG Import into the current document (DesignNext
 * importSvgAdditive): existing objects, page size and History stay; the
 * imported objects are added in one History step at their original
 * coordinates and selected.
 */
export async function importSvgTextIntoSession(
  session: SketchSession,
  text: string,
  fileName: string,
  mode: "append" | "replace" = "append",
  signal?: AbortSignal,
  source: "file" | "assistant" = "file",
): Promise<string[]> {
  if (session.textEdit.getSnapshot()) {
    throw new Error("ابتدا ویرایش متن را به پایان برسانید.");
  }
  const initialDocument = session.documentStore.getState().getDocument();
  const { importSvgWithDesignNext, designNextBoxToSketchItem } =
    await import("./designNextSvgImport");
  const { boxes, page } = await importSvgWithDesignNext(
    text, fileName, mode === "replace", source,
  );
  const { editableSvgText } = await import("./editableSvgText");
  const leaves = await Promise.all(boxes.map(async (box) => {
    const item = designNextBoxToSketchItem(box, createSketchId());
    return (await editableSvgText(item, source === "assistant")) ?? item;
  }));
  signal?.throwIfAborted();
  const items = assembleSvgItems(leaves, boxes);
  if (
    mode === "replace" &&
    session.documentStore.getState().getDocument() !== initialDocument
  ) {
    throw new Error("طرح فعلی تغییر کرده است. لطفاً دوباره فایل را باز کنید.");
  }
  if (session.textEdit.getSnapshot()) {
    throw new Error("ابتدا ویرایش متن را به پایان برسانید.");
  }
  if (!items.length) throw new Error("هیچ شیئی ساخته نشد.");

  const store = session.documentStore.getState();
  const before = store.getDocument();
  store.applyChange(
    {
      ...(mode === "replace" && page ? { page } : {}),
      remove: mode === "replace" ? before.items.map((item) => item.id) : [],
      add: items.map((item) => ({ item })),
    },
    mode === "replace"
      ? "فایل SVG جایگزین طرح شد"
      : "فایل SVG وارد شد",
  );
  if (store.getDocument() === before) throw new Error("هیچ شیئی ساخته نشد.");

  const ids = items.filter(item => !item.parentId).map(item => item.id);
  const editor = session.editorStore.getState();
  if (source === "assistant") editor.clearSelection();
  else editor.selectItems(ids, "replace", { styleOwner: "first" });
  if (mode === "replace" && page) session.fitToPage();
  else session.fitToItems(leaves.map(item => item.id));
  return ids;
}

export function isSvgFile(file: File): boolean {
  return file.type === "image/svg+xml" || /\.svg$/i.test(file.name);
}

/** Read a File and import it into the current session (append or replace). */
export function importSvgFileIntoSession(
  session: SketchSession,
  file: File,
  mode: "append" | "replace" = "append",
): Promise<string[]> {
  if (session.textEdit.getSnapshot()) {
    return Promise.reject(new Error("ابتدا ویرایش متن را به پایان برسانید."));
  }
  if (!isSvgFile(file)) {
    return Promise.reject(new Error("فقط فایل SVG قابل ورود است."));
  }
  const initialDocument = session.documentStore.getState().getDocument();
  return file.text().then((text) => {
    if (
      mode === "replace" &&
      session.documentStore.getState().getDocument() !== initialDocument
    ) {
      throw new Error(
        "طرح فعلی تغییر کرده است. لطفاً دوباره فایل را باز کنید.",
      );
    }
    return importSvgTextIntoSession(session, text, file.name, mode);
  });
}

function reportSvgImportError(error: unknown): void {
  console.error("SVG load failed:", error);
  window.alert(
    error instanceof Error ? error.message : "باز کردن فایل SVG ناموفق بود.",
  );
}

/** Toolbar "svg": pick one .svg file and import it (DesignNext onAddSvgFileChange). */
export function pickAndImportSvg(
  session: SketchSession,
  mode: "append" | "replace" = "append",
): void {
  if (session.textEdit.getSnapshot()) {
    window.alert("ابتدا ویرایش متن را به پایان برسانید.");
    return;
  }
  const input = document.createElement("input");

  input.type = "file";
  input.accept = ".svg,image/svg+xml";

  input.addEventListener("change", () => {
    const file = input.files?.[0];
    if (!file) return;
    void importSvgFileIntoSession(session, file, mode).catch(reportSvgImportError);
  });

  input.click();
}
