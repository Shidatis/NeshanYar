"use client";
import {
  useEffect,
  useRef,
  useReducer,
  useState,
  useContext,
  useSyncExternalStore,
} from "react";
import type { SketchItem } from "@/modules/dashboard/sketch/domain/documents";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import { IconLinkRoundAngle, IconUpload } from "icons";
import TextInput from "st/components/Form/TextInput";
import TextAreaInput from "st/components/Form/TextAreaInput";
import FontSizeCombobox from "st/components/Form/Combobox/FontSizeCombobox";
import FontFamilyCombobox from "st/components/Form/Combobox/components/FontFamilyCombobox";
import Button from "st/components/Button";
import { getSketchElementMeta } from "@/modules/dashboard/sketch/utils/SketchElementMeta";
import FormAccordion from "st/components/Accordion/FormAccordion";
import { commitItemName, createNameDraftController } from "./settingsModel";
import type { FocusEvent } from "react";
import {
  applyTextProperty,
  clearTextPropertyPreview,
  previewTextProperty,
} from "./textPanelModel";
import {
  type TextItem,
  getParagraphFrame,
  TEXT_FONT_SIZE_DECIMALS,
  TEXT_MIN_FONT_SIZE,
  TEXT_MAX_FONT_SIZE,
  TEXT_PARAGRAPH_MIN_FONT_SIZE,
  TEXT_PARAGRAPH_MAX_FONT_SIZE,
} from "@/modules/dashboard/sketch/domain/text/textMetrics";

import {
  TransformPreviewContext,
  noopPreviewSubscribe,
} from "@/modules/dashboard/sketch/workspace/transformPreview";
import { getLoadedFont, loadFont } from "../../../domain/text/curves/fontLoader";
import { useFontCoverage } from "../../canvas/render/useFontCoverage";
import { convertSelectedTextToCurves } from "./selectionActions";

import { uploadCustomFont } from "@/modules/dashboard/sketch/commands/fonts/customFonts";

type Props = {
  session: SketchSession;
  item: SketchItem;
  onCommitText?: () => void;
  onActionComplete?: () => void;
};

/**
 * Commits a text field draft once when the focus leaves the field group
 * (Enter for single-line fields too). Typing alone writes no History.
 */
function useFieldDraft(
  itemId: string,
  commit: (itemId: string, value: string) => void,
) {
  const [controller] = useState(() =>
    createNameDraftController(itemId, commit),
  );
  const [, rerender] = useReducer((count: number) => count + 1, 0);
  // Leaving this item with an open draft commits it to the captured id.
  useEffect(() => () => void controller.commit(), [controller]);
  return {
    draft: controller.getDraft(),
    change(value: string) {
      controller.change(value);
      rerender();
    },
    commit() {
      if (controller.commit()) rerender();
    },
    cancel() {
      controller.cancel();
      rerender();
    },
  };
}

const commitOnFocusLeave =
  (commit: () => void) => (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null;
    if (next && event.currentTarget.contains(next)) return;
    commit();
  };

/**
 * Stage 40-D / 40-E text settings (DesignNext ui/designs-panels.js: font
 * family, clamped font size, content). Changes go through
 * applyTextProperty: the edit session while this text is being edited,
 * otherwise the "set-text-property" operation (one History entry each).
 * Font family / size use the Combobox live preview (onPreview: render-only
 * session.textPreview, no History; onChange: the one commit). Stage 40-E
 * removed the letter-spacing field and the Artistic / Paragraph caption:
 * the mode stays automatic (click = Artistic, drag = Paragraph).
 * Stage E-40-F: the size field shows item.fontSize (a proportional resize
 * changes it); Artistic accepts any valid typed size (decimals, > 1000, up
 * to the technical limit), Paragraph keeps 6..1000 whole numbers. A typed
 * value only previews until Enter commits it (Combobox commitDraft).
 */
const LiveFontSizeField = ({
  session,
  item,
  className,
}: {
  session: SketchSession;
  item: TextItem;
  className?: string;
}) => {
  const previewStore = useContext(TransformPreviewContext);
  const fontSize = useSyncExternalStore(
    previewStore?.subscribe ?? noopPreviewSubscribe,
    () => {
      const previewItem = previewStore
        ?.getSnapshot()
        ?.document.items.find((candidate) => candidate.id === item.id);
      return previewItem?.type === "text"
        ? previewItem.fontSize
        : item.fontSize;
    },
    () => item.fontSize,
  );
  const paragraph = getParagraphFrame(item) !== null;
  return (
    <FontSizeCombobox
      value={fontSize ?? null}
      onPreview={(value) =>
        previewTextProperty(session, item.id, "font-size", value)
      }
      onChange={(value) => {
        clearTextPropertyPreview(session, item.id);
        if (value != null)
          applyTextProperty(session, item.id, "font-size", value);
      }}
      min={paragraph ? TEXT_PARAGRAPH_MIN_FONT_SIZE : TEXT_MIN_FONT_SIZE}
      max={paragraph ? TEXT_PARAGRAPH_MAX_FONT_SIZE : TEXT_MAX_FONT_SIZE}
      decimals={paragraph ? 0 : TEXT_FONT_SIZE_DECIMALS}
      className={className}
    />
  );
};

const TextSettingsFields = ({
  session,
  item,
}: {
  session: SketchSession;
  item: TextItem;
}) => {
  const editing = session.textEdit?.isEditing(item.id) ?? false;
  const customFonts = useSyncExternalStore(
    session.documentStore.subscribe,
    () => session.documentStore.getState().getDocument().customFonts,
    () => session.documentStore.getState().getDocument().customFonts,
  );

  const content = useFieldDraft(item.id, (id, value) => {
    applyTextProperty(session, id, "text", value);
  });
  // Don't queue a font download for every row passed while scrolling.
  // Keep the last preview visible until the hovered font is ready.
  const pendingPreview = useRef<number | null>(null);
  const cancelPreview = () => {
    if (pendingPreview.current !== null) window.clearTimeout(pendingPreview.current);
    pendingPreview.current = null;
  };
  const previewFamily = (family: string | null) => {
    cancelPreview();
    if (!family || getLoadedFont(family)) {
      previewTextProperty(session, item.id, "font-family", family);
      return;
    }
    const timer = window.setTimeout(() => {
      void loadFont(family).then(() => {
        if (pendingPreview.current === timer) {
          pendingPreview.current = null;
          previewTextProperty(session, item.id, "font-family", family);
        }
      }, () => {
        if (pendingPreview.current === timer) {
          pendingPreview.current = null;
          clearTextPropertyPreview(session, item.id);
        }
      });
    }, 70);
    pendingPreview.current = timer;
  };
  // A preview never outlives its field (selection change / unmount).
  useEffect(
    () => () => {
      cancelPreview();
      clearTextPropertyPreview(session, item.id);
    },
    [session, item.id],
  );

  return (
    <div className="gap-16x col-span-2 grid grid-cols-2">
      <div
        className="col-span-2"
        onBlur={editing ? undefined : commitOnFocusLeave(content.commit)}
      >
        <TextAreaInput
          label="متن"
          placeholder="متن را وارد کنید"
          rows={2}
          value={editing ? item.text : (content.draft ?? item.text ?? "")}
          onChange={(value) => {
            // Editing on the canvas: the draft follows live (no History).
            if (editing) {
              applyTextProperty(session, item.id, "text", value ?? "");
            } else {
              content.change(value ?? "");
            }
          }}
        />
      </div>
      <FontFamilyCombobox
        customFamilies={customFonts.map((font) => font.family)}
        label="فونت"
        placeholder="انتخاب فونت"
        value={item.fontFamily ?? null}
        onPreview={previewFamily}
        onChange={(value) => {
          cancelPreview();
          clearTextPropertyPreview(session, item.id);
          applyTextProperty(session, item.id, "font-family", value || "Vazir");
        }}
        className="col-span-2"
      />
      <LiveFontSizeField session={session} item={item} className="col-span-2" />
      {Array.isArray(item.charFills) && (
        <p className="caption-sm text-font-neutral col-span-2">رنگ چندگانه</p>
      )}
    </div>
  );
};

const LayerNameField = ({ session, item }: Props) => {
  const [controller] = useState(() =>
    createNameDraftController(item.id, (id, name) =>
      commitItemName(session, id, name),
    ),
  );
  const [, rerender] = useReducer((count: number) => count + 1, 0);

  // Leaving this item (selection change / unmount) with an open draft
  // commits it to the captured id (never to another item).
  useEffect(() => () => void controller.commit(), [controller]);

  const draft = controller.getDraft();

  return (
    <TextInput
      label="نام لایه"
      placeholder="نام لایه را وارد کنید"
      value={draft ?? item.name ?? ""}
      onChange={(value) => {
        controller.change(value ?? "");
        rerender();
      }}
      onBlur={() => {
        if (controller.commit()) rerender();
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          if (controller.commit()) rerender();
        } else if (event.key === "Escape") {
          event.preventDefault();
          controller.cancel();
          rerender();
        }
      }}
      className="col-span-2"
    />
  );
};

const SketchLayerSettings = ({ session, item, onCommitText, onActionComplete }: Props) => {
  const { label, icon } = getSketchElementMeta(item, "settings");
  const coverage = useFontCoverage(
    item.type === "text" ? item.text : "",
    item.type === "text" ? item.fontFamily : "",
  );
  const conversionBlocked = item.type !== "text" || !item.text.trim() ||
      coverage.status !== "ready" || coverage.missing.length > 0;
  const [isConverting, setIsConverting] = useState(false);
  const [isUploadingFont, setIsUploadingFont] = useState(false);
  const fontInput = useRef<HTMLInputElement>(null);

  const handleFontUpload = async (file: File) => {
    if (isUploadingFont || item.type !== "text") return;
    const documentId = session.documentStore.getState().getDocument().id;
    setIsUploadingFont(true);
    try {
      const font = await uploadCustomFont(file);
      const current = session.documentStore.getState().getDocument();
      const editingTarget = session.textEdit.getSnapshot()?.draft.id === item.id;
      const savedTarget = current.items.some((entry) => entry.id === item.id && entry.type === "text");
      if (current.id !== documentId || (!editingTarget && !savedTarget)) return;
      if (!current.customFonts.some((entry) => entry.assetId === font.assetId)) {
        session.documentStore.getState().applyChange({
          document: { customFonts: [...current.customFonts, font] },
        }, "فونت دلخواه اضافه شد");
      }
      clearTextPropertyPreview(session, item.id);
      applyTextProperty(session, item.id, "font-family", font.family);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "بارگذاری فونت ناموفق بود.");
    } finally {
      setIsUploadingFont(false);
    }
  };

  const handleConvertToCurves = async () => {
    if (isConverting || conversionBlocked || isUploadingFont) return;

    setIsConverting(true);

    try {
      if (session.textEdit.getSnapshot()) {
        onCommitText?.();
      }

      if (await convertSelectedTextToCurves(session)) onActionComplete?.();
    } catch (error) {
      console.error("Convert to curves failed:", error);

      window.alert(
        error instanceof Error ? error.message : "خطا در تبدیل متن به منحنی",
      );
    } finally {
      setIsConverting(false);
    }
  };
  return (
    <div className="">
      <div className="py-12x px-16x gap-8x bg-surface-default flex flex-row items-center">
        <div className="bg-surface-default rounded-8r border-border-subtle px-12x text-font-default flex h-[44px] w-fit items-center justify-center border">
          {icon}
        </div>
        <div className="flex flex-col">
          <h6 className="heading-6">ویژگی‌های {label}</h6>
          {item.type === "text" && (
            <p className="body-base text-font-neutral">{item.text}</p>
          )}
        </div>
      </div>
      <FormAccordion
        title={`ویژگی‌های ${label}`}
        defaultOpen={true}
        className="bg-surface-default p-8x! gap-0! rounded-none border-0"
      >
        <div className="gap-16x p-16x grid grid-cols-2">
          <LayerNameField session={session} item={item} />
          {item.type === "text" && (
            <div className="gap-16x col-span-2 grid  grid-cols-2">
              <TextSettingsFields session={session} item={item} />
              <input
                ref={fontInput}
                type="file"
                accept=".ttf,.otf"
                hidden
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0];
                  event.currentTarget.value = "";
                  if (file) void handleFontUpload(file);
                }}
              />
              <Button
                variant="outlined"
                size="lg"
                iconLeft={<IconUpload />}
                className="col-span-2"
                isDisabled={isUploadingFont}
                onPress={() => fontInput.current?.click()}
              >
                بارگذاری فونت دلخواه
              </Button>
              <div className="gap-8x col-span-2 flex flex-col">
                <Button
                  size="lg"
                  iconLeft={
                    <IconLinkRoundAngle
                      width={24}
                      height={24}
                      viewBox="0 0 24 24"
                    />
                  }
                  isDisabled={isConverting || conversionBlocked || isUploadingFont}
                  onPress={handleConvertToCurves}
                >
                  تبدیل به منحنی
                </Button>
                <p className="caption-sm text-font-neutral">
                  بعد از تبدیل، فونت و ویرایش متن در دسترس نیست.{" "}
                </p>
              </div>
            </div>
          )}
        </div>
      </FormAccordion>
    </div>
  );
};

export default SketchLayerSettings;
