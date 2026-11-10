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
  layoutText,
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
 */
/** Sketch accent (the editor outline color) at 28 % for selected characters. */
const TEXT_SELECTION_BACKGROUND = "rgba(12,158,158,0.28)";
const TEXT_EDITOR_SELECTION_CSS = `textarea[data-sketch-text-editor]::selection{background-color:${TEXT_SELECTION_BACKGROUND};color:transparent;}`;

const SketchTextEditor = ({
  draft,
  onChange,
  onCommit,
  onSelectionChange,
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
  const caret = draft.fontSize * 0.6;
  const lineHeight = draft.fontSize * TEXT_LINE_HEIGHT;
  // Artistic: caret slack on the left, the right edge stays on the measured
  // box edge (lines are right aligned). Paragraph: exactly the frame.
  const width = frame ? frame.width : Math.max(layout.width, caret) + caret;
  const height = frame ? frame.height : Math.max(layout.height, lineHeight);
  const x = frame ? 0 : layout.width - width;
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

  // Shared by the textarea and the range mirror: identical CSS layout.
  const textStyle: CSSProperties = {
    width: "100%",
    height: "100%",
    margin: 0,
    padding: `${inset.y}px ${inset.x}px`,
    boxSizing: "border-box",
    border: "none",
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
    inactive && inactive.text === draft.text && inactive.end <= draft.text.length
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
      <SketchTextGraphic item={draft} />
      <g transform={`matrix(${a} ${b} ${c} ${d} ${e} ${f})`}>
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
              <mark style={{ background: TEXT_SELECTION_BACKGROUND, color: "transparent" }}>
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
              setInactive(start === end ? null : { start, end, text: node.value });
            }}
            onFocus={() => setInactive(null)}
            onPointerDown={(event) => event.stopPropagation()}
            onPointerUp={(event) => event.stopPropagation()}
            onPointerMove={(event) => event.stopPropagation()}
            onDoubleClick={(event) => event.stopPropagation()}
            style={{
              ...textStyle,
              display: "block",
              outline: "1px dashed #0C9E9E",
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
