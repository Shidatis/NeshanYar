"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type SyntheticEvent,
} from "react";

import {
  getParagraphFrame,
  getTextLineAdvance,
  layoutText,
  measureTextLocalBounds,
  resolveTextFontFamilyCss,
  TEXT_LINE_HEIGHT,
} from "@/modules/dashboard/sketch/domain/text/textMetrics";
import type { TextRange } from "@/modules/dashboard/sketch/domain/text/charFills";
import {
  resolveTextEditorKey,
  type TextDraftItem,
} from "@/modules/dashboard/sketch/application/interactions/text/textEditing";
import SketchTextGraphic from "./SketchTextGraphic";

interface SketchTextEditorProps {
  draft: TextDraftItem;
  zoom: number;
  onChange: (text: string) => void;
  onCommit: () => void;
  /** Textarea selection (DesignNext rememberTextSelection). */
  onSelectionChange?: (range: TextRange | null) => void;
}

/**
 * Inline text editor (Stage 40-B, 40-D). The visible text is the SAME SVG
 * preview as the canvas (charFills, stroke, wrap, clip); a transparent
 * textarea on top owns caret, selection, IME and typing (DesignNext keeps
 * the textarea transparent over its glyph preview). Both live in the item
 * transform, so they follow zoom, resize (textScale) and rotation.
 *
 * Blur does NOT leave edit mode (DesignNext): the color panel / palette may
 * take the focus while the range stays saved. Edit mode ends on Escape,
 * Ctrl/Cmd+Enter, a canvas press, a tool change or a selection change.
 *
 * Stage E-40-G: the edit box is an SVG rect in the item transform (DesignNext
 * .design-textbox.is-editing dashed border), independent of the textarea:
 * 1 screen px at every zoom (non-scaling stroke), never clipped, visible
 * before the first character. Paragraph = exactly item.frame (the rect the
 * user dragged, the same rect as the drag preview); Artistic = the measured
 * text (line boxes united with the real ink) + caret room. The textarea is
 * only input / caret / selection: no outline, border or UA sizing.
 */
/** Sketch accent (the edit frame color) at 28 % for selected characters. */
const TEXT_EDIT_FRAME_COLOR = "#0C9E9E";
const TEXT_SELECTION_BACKGROUND = "rgba(12,158,158,0.28)";
const TEXT_EDITOR_SELECTION_CSS =
  `textarea[data-sketch-text-editor]::selection{background-color:${TEXT_SELECTION_BACKGROUND};color:transparent;}` +
  // UA / global focus rings and scrollbars never draw a second box.
  `textarea[data-sketch-text-editor]:focus,textarea[data-sketch-text-editor]:focus-visible{outline:none;box-shadow:none;}` +
  `textarea[data-sketch-text-editor]::-webkit-scrollbar{display:none;}`;

/**
 * Artistic edit box (em of the font size): room for the caret beside the
 * measured text, and the width of the still-empty box (small, proportional
 * to the font size, DesignNext ARTISTIC_CLICK box before typing).
 */
const TEXT_EDIT_CARET_ROOM_EM = 0.15;
const TEXT_EDIT_CARET_ROOM_MIN = 2;
const TEXT_EDIT_EMPTY_WIDTH_EM = 0.5;

const SketchTextEditor = ({
  draft,
  onChange,
  onCommit,
  onSelectionChange,
  zoom,
}: SketchTextEditorProps) => {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    node.focus({ preventScroll: true });
    // Existing text: caret at the end (DesignNext: caret 0 only when empty).
    const end = node.value.length;
    node.setSelectionRange(end, end);
  }, [draft.id]);

  const layout = layoutText(draft);
  const frame = getParagraphFrame(draft);
  const caretRoom = Math.max(
    TEXT_EDIT_CARET_ROOM_MIN,
    draft.fontSize * TEXT_EDIT_CARET_ROOM_EM,
  );
  const lineHeight = getTextLineAdvance(draft.fontSize);
  // Paragraph: exactly the frame, whatever the content (wrap / overflow
  // only, no auto-fit). Artistic: the measured width (small empty box)
  // + caret room on the left; the right edge stays on the measured box
  // edge (lines are right aligned), so the box grows with the content.
  const width = frame
    ? frame.width
    : Math.max(layout.width, draft.fontSize * TEXT_EDIT_EMPTY_WIDTH_EM) +
      caretRoom;
  const height = frame ? frame.height : Math.max(layout.height, lineHeight);
  const x = frame ? 0 : layout.width - width;
  // Visible edit box: Paragraph = the frame; Artistic = the textarea area
  // united with the real ink (a deep descender or tall mark stays inside).
  const ink = frame ? null : measureTextLocalBounds(draft);
  const boxTop = ink ? Math.min(0, ink.y) : 0;
  const boxBottom = ink ? Math.max(height, ink.y + ink.height) : height;
  // Paragraph: the DesignNext content inset (11 x 7) as textarea padding,
  // the same inset the SVG lines use. No other offset: both sides place the
  // baseline with the CSS line model of the real font (textMetrics).
  const inset = layout.inset;
  const { a, b, c, d, e, f } = draft.transform;

  // The browser hides a textarea selection while another control (font
  // Combobox, palette) has the focus; the range itself is kept (DesignNext
  // rememberTextSelection), so it stays visible through a same-layout mirror.
  const [inactive, setInactive] = useState<{
    start: number;
    end: number;
    text: string;
  } | null>(null);

  const reportSelection = (event: SyntheticEvent<HTMLTextAreaElement>) => {
    const node = event.currentTarget;
    const start = node.selectionStart ?? 0;
    const end = node.selectionEnd ?? start;
    onSelectionChange?.(start === end ? null : { start, end });
  };

  // Shared by the textarea and the range mirror: identical CSS layout. The
  // UA textarea defaults (border, padding, min / intrinsic size, rows /
  // cols, focus ring, scrollbars) are neutralized so the edit area is
  // exactly the foreignObject.
  const textStyle: CSSProperties = {
    width: "100%",
    height: "100%",
    minWidth: 0,
    minHeight: 0,
    maxWidth: "none",
    maxHeight: "none",
    margin: 0,
    padding: `${inset.y}px ${inset.x}px`,
    boxSizing: "border-box",
    border: "none",
    borderRadius: 0,
    boxShadow: "none",
    overflow: "hidden",
    whiteSpace: frame ? "pre-wrap" : "pre",
    overflowWrap: frame ? "break-word" : "normal",
    // Each line takes its own direction, like the SVG lines.
    unicodeBidi: "plaintext",
    fontFamily: resolveTextFontFamilyCss(draft.fontFamily),
    fontSize: `${draft.fontSize}px`,
    lineHeight: TEXT_LINE_HEIGHT,
    letterSpacing: `${draft.letterSpacing}px`,
    // The SVG preview shows the glyphs (per-character colors).
    color: "transparent",
    textAlign: "right",
  };
  const highlight =
    inactive &&
    inactive.text === draft.text &&
    inactive.end <= draft.text.length
      ? inactive
      : null;

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    const native = event.nativeEvent;
    const action = resolveTextEditorKey({
      key: event.key,
      ctrlKey: event.ctrlKey,
      metaKey: event.metaKey,
      isComposing: native.isComposing,
      keyCode: native.keyCode,
    });

    // Typing / shortcuts stay inside the editor.
    event.stopPropagation();

    if (action === "commit") {
      event.preventDefault();
      onCommit();
    }
  };

  return (
    <g data-sketch-text-editing={draft.id}>
      <SketchTextGraphic item={draft} zoom={zoom} />
      <g transform={`matrix(${a} ${b} ${c} ${d} ${e} ${f})`}>
        <rect
          data-sketch-text-edit-box
          x={x}
          y={boxTop}
          width={width}
          height={boxBottom - boxTop}
          fill="none"
          stroke={TEXT_EDIT_FRAME_COLOR}
          strokeDasharray="4 3"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
          pointerEvents="none"
        />
        <foreignObject
          data-sketch-text-editor-frame
          x={x}
          y={0}
          width={width}
          height={height}
          overflow={frame ? "hidden" : "visible"}
        >
          {/* Character selection: Sketch accent instead of the browser's
              default highlight; the glyphs stay the SVG preview's. */}
          <style>{TEXT_EDITOR_SELECTION_CSS}</style>
          {highlight && (
            <div
              aria-hidden
              data-sketch-text-editor-range
              dir={layout.direction}
              style={{
                ...textStyle,
                position: "absolute",
                left: 0,
                top: 0,
                pointerEvents: "none",
              }}
            >
              {highlight.text.slice(0, highlight.start)}
              <mark
                style={{
                  background: TEXT_SELECTION_BACKGROUND,
                  color: "transparent",
                }}
              >
                {highlight.text.slice(highlight.start, highlight.end)}
              </mark>
              {highlight.text.slice(highlight.end)}
            </div>
          )}
          <textarea
            ref={ref}
            data-sketch-text-editor
            aria-label="text"
            dir={layout.direction}
            value={draft.text}
            spellCheck={false}
            rows={1}
            wrap={frame ? "soft" : "off"}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
            onKeyUp={reportSelection}
            onSelect={reportSelection}
            onMouseUp={reportSelection}
            onBlur={(event) => {
              reportSelection(event);
              const node = event.currentTarget;
              const start = node.selectionStart ?? 0;
              const end = node.selectionEnd ?? start;
              setInactive(
                start === end ? null : { start, end, text: node.value },
              );
            }}
            onFocus={() => setInactive(null)}
            onPointerDown={(event) => {
              // E-41-D-1: a middle press bubbles to the canvas quick pan
              // (which prevents its default, so caret/selection stay put).
              if (event.button !== 1) event.stopPropagation();
            }}
            onPointerUp={(event) => event.stopPropagation()}
            onPointerMove={(event) => event.stopPropagation()}
            onDoubleClick={(event) => event.stopPropagation()}
            style={{
              ...textStyle,
              display: "block",
              // The edit box is the SVG rect above, never a textarea outline.
              outline: "none",
              appearance: "none",
              WebkitAppearance: "none",
              scrollbarWidth: "none",
              background: "transparent",
              resize: "none",
              caretColor: draft.fill ?? "#111",
            }}
          />
        </foreignObject>
      </g>
    </g>
  );
};

export default SketchTextEditor;
