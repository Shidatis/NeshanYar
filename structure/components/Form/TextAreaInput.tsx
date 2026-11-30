"use client";

import { IconMaximizeSquare } from "icons";
import React, { useCallback, useRef, useState } from "react";
import { TextArea, TextField } from "react-aria-components";
import FieldFrame from "./FieldFrame";
import { DefaultFieldProps } from "st/types/elementTypes";
import { cn } from "st/utils/utils";

interface ITextAreaInputProps extends DefaultFieldProps {
  ref?: React.Ref<HTMLTextAreaElement>;
  value?: string;
  onChange: (value?: string) => void;
  rows?: number;
  hasStar?: boolean;
  starColor?: "primary" | "accent" | "error" | "warning" | "info" | "success";
  maxHeight?: number;
  onKeyPress?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
}

const MAX_HEIGHT = 240;
const KEY_STEP = 24;
const DRAG_THRESHOLD = 4;

const TextAreaInput: React.FC<ITextAreaInputProps> = ({
  value,
  onChange,
  isDisabled,
  label,
  Right,
  Left,
  state = isDisabled ? "disabled" : "default",
  description,
  errorMessage,
  className,
  groupClassName,
  hasSub,
  rows = 3,
  hasStar,
  starColor,
  maxHeight = MAX_HEIGHT,
  ref: externalRef,
  onKeyPress,
  ...rest
}) => {
  const textAreaRef = useRef<HTMLTextAreaElement | null>(null);
  const baseHeightRef = useRef(0);
  const dragRef = useRef<{ startY: number; startHeight: number } | null>(null);
  const draggedRef = useRef(false);

  const [height, setHeight] = useState<number | null>(null);
  const isExpanded = height != null;

  const setTextAreaRef = useCallback(
    (node: HTMLTextAreaElement | null) => {
      textAreaRef.current = node;
      if (typeof externalRef === "function") externalRef(node);
      else if (externalRef) externalRef.current = node;
    },
    [externalRef],
  );

  const getBaseHeight = () => {
    if (!baseHeightRef.current && textAreaRef.current) {
      baseHeightRef.current = textAreaRef.current.offsetHeight;
    }
    return baseHeightRef.current;
  };

  const resizeTo = (next: number) =>
    setHeight(
      next > getBaseHeight() ? Math.round(Math.min(next, maxHeight)) : null,
    );

  const toggleSize = () => {
    const base = getBaseHeight();
    resizeTo(
      isExpanded ? base : Math.max(base * 2, Math.min(maxHeight, base * 3)),
    );
  };

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 || !textAreaRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    draggedRef.current = false;
    dragRef.current = {
      startY: e.clientY,
      startHeight: textAreaRef.current.offsetHeight,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const delta = e.clientY - drag.startY;
    if (!draggedRef.current && Math.abs(delta) < DRAG_THRESHOLD) return;
    draggedRef.current = true;
    resizeTo(drag.startHeight + delta);
  };

  const endDrag = () => {
    dragRef.current = null;
  };

  const onClick = () => {
    if (draggedRef.current) {
      draggedRef.current = false;
      return;
    }
    toggleSize();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const current = textAreaRef.current?.offsetHeight ?? 0;
    resizeTo(current + (e.key === "ArrowDown" ? KEY_STEP : -KEY_STEP));
  };

  return (
    <TextField
      value={value ?? ""}
      onChange={onChange}
      isDisabled={isDisabled}
      className={cn("gap-4x flex w-full flex-col", className)}
    >
      <FieldFrame
        label={label}
        state={state}
        size="auto"
        description={description}
        errorMessage={errorMessage}
        hasSub={hasSub}
        Right={Right}
        Left={Left}
        groupOnMouseDownCapture={(e: any) => {
          if (
            e.target.tagName === "TEXTAREA" ||
            e.target.closest(
              "button, [role='button'], [data-textarea-resize], [aria-roledescription='upload']",
            )
          ) {
            return;
          }
          e.preventDefault();
          const textArea = e.currentTarget.querySelector("TEXTAREA");
          textArea?.focus();
        }}
        hasStar={hasStar}
        starColor={starColor}
        groupClassName={groupClassName}
      >
        <div className="gap-8x flex w-full min-w-0 flex-col self-stretch">
          <TextArea
            rows={rows}
            className="leading-inherit min-h-0 w-full resize-none bg-transparent py-0 outline-none"
            maxLength={1000}
            {...rest}
            ref={setTextAreaRef}
            style={height != null ? { height } : undefined}
            onKeyPress={onKeyPress}
          />
          <button
            type="button"
            data-textarea-resize=""
            aria-expanded={isExpanded}
            aria-label={
              isExpanded ? "کوچک کردن کادر متن" : "بزرگ کردن کادر متن"
            }
            title="برای تغییر اندازه بکشید یا کلیک کنید"
            disabled={isDisabled}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onClick={onClick}
            onKeyDown={onKeyDown}
            className={cn(
              "text-font-default rounded-4r focus-visible:shadow-focus flex size-6 shrink-0 touch-none items-center justify-center self-end outline-none select-none",
              isDisabled
                ? "cursor-not-allowed opacity-50"
                : "hover:bg-surface-subtle cursor-ns-resize",
            )}
          >
            <IconMaximizeSquare className="pointer-events-none size-6 shrink-0" />
          </button>
        </div>
      </FieldFrame>
    </TextField>
  );
};

export default TextAreaInput;
