import React, { Fragment, useLayoutEffect, useRef, useState } from "react";
import { Overlay, useOverlay, useOverlayPosition } from "react-aria";
import { useOverlayTriggerState } from "react-stately";
import { cn } from "st/utils/utils";

type OverlayTriggerState = ReturnType<typeof useOverlayTriggerState>;

export default function RulerPopup({
  state,
  onDismiss,
  triggerRef,
  portal,
  children,
  className,
  ...overlayTriggerProps
}: {
  state: OverlayTriggerState;
  onDismiss: VoidFunction;
  triggerRef: React.RefObject<HTMLDivElement | null>;
  portal: boolean;
  children: React.ReactNode;
} & React.HTMLAttributes<HTMLElement>) {
  const ref = useRef<HTMLDivElement>(null);
  const [forceUpdate, setForceUpdate] = useState(0);

  const { overlayProps } = useOverlay(
    {
      isOpen: state.isOpen,
      onClose: onDismiss,
      isDismissable: true,
      shouldCloseOnBlur: false,
    },
    ref,
  );

  const { overlayProps: positionProps } = useOverlayPosition({
    targetRef: triggerRef,
    overlayRef: ref,
    isOpen: state.isOpen,
    placement: "bottom start",
    offset: 8,
    onClose: () => {},
  });

  useLayoutEffect(() => {
    if (!state.isOpen) return;
    const timer = setTimeout(() => {
      setForceUpdate((prev) => prev + 1);
    }, 0);
    return () => clearTimeout(timer);
  }, [state.isOpen]);

  const isReady = positionProps.style?.position !== "fixed";
  const Container = portal ? Overlay : Fragment;

  return (
    <Container>
      <div
        key={forceUpdate}
        {...overlayTriggerProps}
        {...overlayProps}
        {...positionProps}
        ref={ref}
        {...(portal ? { "data-react-aria-top-layer": true } : null)}
        style={{ ...positionProps.style }}
        onWheel={(e) => e.stopPropagation()}
        className={cn(
          "ruler-dp-popover rounded-12r bg-surface-default z-[9999] origin-top border border-transparent shadow transition-opacity duration-150 ease-out select-none",
          state.isOpen && isReady
            ? "opacity-100"
            : "pointer-events-none opacity-0",
          className,
        )}
      >
        {children}
      </div>
    </Container>
  );
}
