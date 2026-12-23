import type { SketchDocument } from "../../domain/documents";
import { legacyAssistantBackground } from "../import-svg/assistantBackground";
import { exportItems } from "./designNextAdapter";

export function pricingDocument(document: SketchDocument): SketchDocument {
  const legacyId = legacyAssistantBackground(document);
  const items = document.items.filter(item =>
    item.type !== "svg" || (item.assistantBackgroundId !== item.id && item.id !== legacyId),
  );
  if (items.length === document.items.length) return document;
  const result = { ...document, items };
  if (!exportItems(result).length) {
    throw new Error("به‌جز زمینهٔ طرح دستیار، شکلی برای قیمت‌گذاری وجود ندارد.");
  }
  return result;
}
