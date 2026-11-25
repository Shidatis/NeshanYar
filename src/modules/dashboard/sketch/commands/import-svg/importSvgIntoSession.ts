import type { SketchSession } from "../../application/editor/SketchSession";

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
): Promise<string[]> {
  if (session.textEdit.getSnapshot()) {
    throw new Error("ابتدا ویرایش متن را به پایان برسانید.");
  }
  const { importSvgWithDesignNext, designNextBoxToSketchItem } =
    await import("./designNextSvgImport");
  const { boxes } = await importSvgWithDesignNext(text, fileName);
  const items = boxes.map((box) =>
    designNextBoxToSketchItem(box, crypto.randomUUID()),
  );
  if (!items.length) throw new Error("هیچ شیئی ساخته نشد.");

  const store = session.documentStore.getState();
  const before = store.getDocument();
  store.applyChange({ add: items.map((item) => ({ item })) });
  if (store.getDocument() === before) throw new Error("هیچ شیئی ساخته نشد.");

  const ids = items.map((item) => item.id);
  session.editorStore.getState().selectItems(ids, "replace", {
    styleOwner: "first",
  });
  return ids;
}

/** Toolbar "svg": pick one .svg file and import it (DesignNext onAddSvgFileChange). */
export function pickAndImportSvg(session: SketchSession): void {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".svg,image/svg+xml";
  input.addEventListener("change", () => {
    const file = input.files?.[0];
    if (!file) return;
    file
      .text()
      .then((text) => importSvgTextIntoSession(session, text, file.name))
      .catch((error: unknown) => {
        console.error("SVG import failed:", error);
        window.alert(
          error instanceof Error ? error.message : "افزودن SVG ناموفق بود.",
        );
      });
  });
  input.click();
}
