import type { SketchSession } from "../../application/editor/SketchSession";
import { resolveTextEditCommit } from "../../application/interactions/text/textEditing";
import { applyDocumentChange } from "../../domain/documents/applyDocumentChange";

// Include ongoing typing without ending the editing session or changing history.
export function exportSnapshot(session: SketchSession) {
  const document = session.documentStore.getState().getDocument();
  const edit = session.textEdit.getSnapshot();
  if (!edit) return document;
  const commit = resolveTextEditCommit(edit, document);
  return commit ? applyDocumentChange(document, commit.change) : document;
}
